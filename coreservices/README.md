# Core Services

Spring Boot service for structured catalog records in PostgreSQL.

## Run in Spring Tool Suite

1. Import this folder as an existing Maven project.
2. Confirm PostgreSQL is running and `product_catalog` exists.
3. Update `src/main/resources/application.properties` if your database username or password is different.
4. Run `CoreServicesApplication`.

The service seeds sample categories and products the first time it starts.

## Endpoints

- `GET /api/products`
- `GET /api/products/{id}`
- `POST /api/products/bulk`
- `GET /api/categories`

