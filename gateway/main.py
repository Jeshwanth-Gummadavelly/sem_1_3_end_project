import os
from typing import Any
from datetime import datetime, timedelta

import jwt
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

CORE_SERVICE_URL = os.getenv("CORE_SERVICE_URL", "http://localhost:8181/api")
TASK_SERVICE_URL = os.getenv("TASK_SERVICE_URL", "http://localhost:5100/api")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3100")

JWT_SECRET = os.getenv("JWT_SECRET", "super-secret-key-for-product-catalog")
JWT_ALGORITHM = "HS256"

app = FastAPI(
    title="Product Catalog Gateway",
    description="FastAPI gateway composing Spring Boot core services and Node.js search services.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3100",
        "http://localhost:3101",
        "http://127.0.0.1:3100",
        "http://127.0.0.1:3101"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SearchRequest(BaseModel):
    query: str
    limit: int = 8


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ReviewRequest(BaseModel):
    rating: int
    comment: str


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=120)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def verify_jwt(authorization: str | None = Header(default=None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Authentication token required")
    try:
        parts = authorization.split(" ")
        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise HTTPException(status_code=401, detail="Invalid authorization header format")
        token = parts[1]
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def call_service(method: str, url: str, **kwargs: Any) -> Any:
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.request(method, url, **kwargs)
            response.raise_for_status()
            return response.json()
    except httpx.HTTPStatusError as exc:
        raise HTTPException(status_code=exc.response.status_code, detail=exc.response.text) from exc
    except httpx.RequestError as exc:
        raise HTTPException(status_code=503, detail=f"Service unavailable: {exc.request.url}") from exc


@app.get("/api/health")
async def health():
    return {"status": "ok", "gateway": "running"}


@app.get("/api/products")
async def list_products(
    category: str | None = None,
    brand: str | None = None,
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    in_stock: bool | None = None,
    q: str | None = None,
):
    params = {
        "category": category,
        "brand": brand,
        "minPrice": min_price,
        "maxPrice": max_price,
        "inStock": in_stock,
        "q": q,
    }
    return await call_service("GET", f"{CORE_SERVICE_URL}/products", params={k: v for k, v in params.items() if v is not None})


@app.get("/api/products/{product_id}")
async def get_product(product_id: int, user: dict = Depends(verify_jwt)):
    product = await call_service("GET", f"{CORE_SERVICE_URL}/products/{product_id}")
    description = await call_service("GET", f"{TASK_SERVICE_URL}/descriptions/by-sku/{product['sku']}")
    try:
        reviews = await call_service("GET", f"{TASK_SERVICE_URL}/descriptions/reviews/{product_id}")
    except Exception:
        reviews = []
    product["story"] = description
    product["reviews"] = reviews
    return product


@app.post("/api/products/{product_id}/reviews")
async def add_review(product_id: int, payload: ReviewRequest, user: dict = Depends(verify_jwt)):
    user_email = user.get("email", "anonymous@example.com")
    user_name = user_email.split("@")[0].capitalize()
    
    review_data = {
        "productId": product_id,
        "userName": user_name,
        "userEmail": user_email,
        "rating": payload.rating,
        "comment": payload.comment
    }
    return await call_service("POST", f"{TASK_SERVICE_URL}/descriptions/reviews", json=review_data)


@app.get("/api/categories")
async def categories():
    return await call_service("GET", f"{CORE_SERVICE_URL}/categories")


@app.post("/api/auth/signup")
async def signup(payload: SignupRequest):
    res = await call_service("POST", f"{CORE_SERVICE_URL}/auth/signup", json=payload.model_dump())
    token = create_access_token({"id": res["id"], "email": res["email"]})
    res["token"] = token
    return res


@app.post("/api/auth/login")
async def login(payload: LoginRequest):
    res = await call_service("POST", f"{CORE_SERVICE_URL}/auth/login", json=payload.model_dump())
    token = create_access_token({"id": res["id"], "email": res["email"]})
    res["token"] = token
    return res


@app.post("/api/search")
async def semantic_search(payload: SearchRequest, user: dict = Depends(verify_jwt)):
    search = await call_service("POST", f"{TASK_SERVICE_URL}/search", json=payload.model_dump())
    product_ids = [item["productId"] for item in search["matches"]]
    products = await call_service("POST", f"{CORE_SERVICE_URL}/products/bulk", json={"ids": product_ids})
    product_map = {product["id"]: product for product in products}

    enriched = []
    for match in search["matches"]:
        product = product_map.get(match["productId"])
        if product:
            product["semanticScore"] = match["score"]
            product["reason"] = match["reason"]
            enriched.append(product)

    return {"query": payload.query, "results": enriched, "logId": search.get("logId")}
