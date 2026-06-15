# FastAPI Gateway

Single API layer for the React frontend. The gateway composes data from Spring Boot and Node.js services.

## Run in VS Code

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8100
```

## Endpoints

- `GET /api/products`
- `GET /api/products/{id}`
- `GET /api/categories`
- `POST /api/search`
