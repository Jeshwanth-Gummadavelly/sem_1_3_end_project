# API-Driven Product Catalog Application

Hackathon-ready microservice project using one React frontend, a FastAPI gateway, Spring Boot + PostgreSQL for core catalog data, and Node.js + MongoDB for rich descriptions and semantic discovery.

## Architecture

```mermaid
flowchart LR
  UI["React Frontend :3100"] --> GW["FastAPI Gateway :8100"]
  GW --> CORE["Spring Boot Core Services :8181"]
  GW --> TASK["Node.js Task/Search Services :5100"]
  CORE --> PG["PostgreSQL"]
  TASK --> MDB["MongoDB"]
```

## What Each App Does

- `frontend`: Professional React catalog UI with filters, product detail preview, and natural-language search.
- `gateway`: Single public API for the frontend. It forwards structured catalog requests to Spring Boot and discovery requests to Node.
- `coreservices`: Spring Boot service for products, categories, pricing, and inventory in PostgreSQL.
- `taskservices`: Node/Express service for product descriptions, search logs, and semantic product search in MongoDB.

## Ports

- Frontend: `http://localhost:3100`
- Gateway: `http://localhost:8100`
- Spring Boot Core Services: `http://localhost:8181`
- Node Task/Search Services: `http://localhost:5100`
- PostgreSQL host port: `5544`
- MongoDB host port: `27028`

## Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE product_catalog;
```

MongoDB can be local or Atlas. The Node service defaults to:

```text
mongodb://127.0.0.1:27028/product_catalog
```

## Run Order

1. Start PostgreSQL and MongoDB.
2. Open `coreservices` in Spring Tool Suite and run `CoreServicesApplication`.
3. Open `taskservices` in VS Code:

```bash
npm install
npm run dev
```

4. Open `gateway` in VS Code:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8100
```

5. Open `frontend` in VS Code:

```bash
npm install
npm run dev
```

## Demo Flow

1. Visit the React frontend.
2. Browse products by category, brand, stock status, price range, and rating.
3. Search naturally, for example:
   - `Affordable gaming laptop`
   - `Best phone for photography`
   - `Noise cancelling headphones for travel`
4. Open a product detail panel to show PostgreSQL structured data and MongoDB rich description together.
