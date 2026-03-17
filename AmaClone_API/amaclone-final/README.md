# AmaClone API

RESTful backend for the AmaClone (Amazon clone) project. Built with Spring Boot 3.2, PostgreSQL, Spring Security, and JWT authentication.

---

## Tech Stack

- **Java 17** · **Spring Boot 3.2**
- **Spring Data JPA** (Hibernate)
- **Spring Security + JWT**
- **PostgreSQL**
- **Swagger UI** (SpringDoc OpenAPI)
- **Lombok** · **Maven Wrapper**

---

## Role System

There are exactly two roles:

| Feature | Public | CUSTOMER | SELLER |
|---------|--------|----------|--------|
| Browse products & categories | ✅ | ✅ | ✅ |
| Read reviews | ✅ | ✅ | ✅ |
| Register / Login | ✅ | ✅ | ✅ |
| Cart (own) | ❌ | ✅ | ✅ |
| Wishlist (own) | ❌ | ✅ | ✅ |
| Place an order | ❌ | ✅ | ✅ |
| View own orders | ❌ | ✅ | ✅ |
| Write / edit / delete own review | ❌ | ✅ | ✅ |
| View & update own profile | ❌ | ✅ | ✅ |
| List a new product | ❌ | ❌ | ✅ |
| Edit / delete own product listings | ❌ | ❌ | ✅ |
| View all orders (seller dashboard) | ❌ | ❌ | ✅ |
| Update order status (Processing → Shipped → Delivered) | ❌ | ❌ | ✅ |
| Create / edit / delete categories | ❌ | ❌ | ✅ |

---

## Project Structure

```
amaclone-api/
├── .mvn/wrapper/                  # Maven wrapper config
├── db/
│   └── amaclone_postgres.sql      # Full schema + sample data
├── src/main/java/com/amaclone/api/
│   ├── config/                    # SecurityConfig, CorsConfig, OpenApiConfig, DataInitializer
│   ├── controller/                # REST controllers (Auth, Product, Category, Review, User, Order, Cart, Wishlist)
│   ├── dto/                       # Request/Response objects
│   ├── entity/                    # JPA entities
│   ├── exception/                 # Global error handler
│   ├── repository/                # Spring Data JPA repositories
│   ├── security/                  # JwtUtils, JwtAuthFilter
│   └── service/                   # Business logic
├── src/main/resources/
│   └── application.properties
├── mvnw / mvnw.cmd                # Maven wrapper
├── Procfile                       # Railway deployment
└── system.properties              # Railway Java version
```

---

## Running Locally

### Prerequisites
- Java 17 — https://adoptium.net
- Docker — https://docker.com

### Step 1 — Start PostgreSQL

**PowerShell:**
```powershell
docker run --name amaclone-db `
  -e POSTGRES_DB=amaclone `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=postgres `
  -p 5433:5432 `
  -d postgres:16
```

**CMD:**
```cmd
docker run --name amaclone-db -e POSTGRES_DB=amaclone -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5433:5432 -d postgres:16
```

> Using port **5433** to avoid conflict with any local PostgreSQL on 5432.

### Step 2 — Seed the database

**PowerShell:**
```powershell
Get-Content db\amaclone_postgres.sql | docker exec -i amaclone-db psql -U postgres -d amaclone
```

**CMD:**
```cmd
docker exec -i amaclone-db psql -U postgres -d amaclone < db\amaclone_postgres.sql
```

### Step 3 — Configure `application.properties`

```properties
spring.datasource.url=jdbc:postgresql://localhost:5433/amaclone
spring.datasource.username=postgres
spring.datasource.password=postgres
spring.jpa.hibernate.ddl-auto=update
```

### Step 4 — Run

**Mac / Linux:**
```bash
./mvnw spring-boot:run
```
**Windows:**
```bash
mvnw.cmd spring-boot:run
```

### Step 5 — Open Swagger UI

```
http://localhost:8081/swagger-ui.html
```

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| CUSTOMER | john.doe@example.com | password123 |
| SELLER | jane.smith@example.com | password123 |

---

## Authentication

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123",
  "phone": "+1 555 000 0001",
  "role": "ROLE_CUSTOMER"
}
```
> `role` must be `"ROLE_CUSTOMER"` or `"ROLE_SELLER"`. Defaults to `ROLE_CUSTOMER` if omitted.

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "secret123"
}
```

**Response:**
```json
{
  "token": "<jwt>",
  "type": "Bearer",
  "user": { "id": "...", "name": "Alice", "email": "...", "role": "ROLE_CUSTOMER", ... }
}
```

Use the token in all protected requests:
```
Authorization: Bearer <token>
```

---

## API Endpoints

### Auth — public
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (choose CUSTOMER or SELLER) |
| POST | `/api/auth/login` | Login |

### Products — public read, SELLER write
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | All products (`?search=`, `?categoryId=`, `?brand=`, `?minPrice=`, `?maxPrice=`, `?inStock=`, `?sellerId=`) |
| GET | `/api/products/{id}` | Single product |
| GET | `/api/products/category/{categoryId}` | By category |
| GET | `/api/products/my-listings` | Seller's own listings 🔒 SELLER |
| POST | `/api/products` | List new product 🔒 SELLER |
| PUT | `/api/products/{id}` | Update own product 🔒 SELLER (owner only) |
| DELETE | `/api/products/{id}` | Delete own product 🔒 SELLER (owner only) |

### Categories — public read, SELLER write
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | All categories |
| GET | `/api/categories/{id}` | Single category |
| POST | `/api/categories` | Create category 🔒 SELLER |
| PUT | `/api/categories/{id}` | Update category 🔒 SELLER |
| DELETE | `/api/categories/{id}` | Delete category 🔒 SELLER |

### Reviews — public read, login to write
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reviews` | All reviews |
| GET | `/api/reviews/{id}` | Single review |
| GET | `/api/reviews/product/{productId}` | Reviews for a product |
| POST | `/api/reviews` | Create review 🔒 login required |
| PUT | `/api/reviews/{id}` | Update own review 🔒 author only |
| DELETE | `/api/reviews/{id}` | Delete own review 🔒 author only |

### Orders — login required
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | All orders 🔒 SELLER only |
| GET | `/api/orders/my-orders` | Own orders 🔒 CUSTOMER or SELLER |
| GET | `/api/orders/{id}` | Single order 🔒 own or SELLER |
| GET | `/api/orders/user/{userId}` | Orders by user 🔒 own or SELLER |
| POST | `/api/orders` | Place order 🔒 login required |
| PATCH | `/api/orders/{id}/status` | Update status 🔒 SELLER only |

### Cart — login required (own cart only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart` | Get cart |
| POST | `/api/cart` | Add item |
| PATCH | `/api/cart/{productId}` | Update quantity |
| DELETE | `/api/cart/{productId}` | Remove item |
| DELETE | `/api/cart` | Clear cart |

### Wishlist — login required (own wishlist only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wishlist` | Get wishlist |
| POST | `/api/wishlist` | Add item |
| DELETE | `/api/wishlist/{productId}` | Remove item |
| GET | `/api/wishlist/{productId}/check` | Check if wishlisted |

### Users — login required (own profile only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/{id}` | Get own profile |
| PUT | `/api/users/{id}` | Update own profile |
| POST | `/api/users/{id}/addresses` | Add address |

---

## Deploying to Railway

1. Push this repo to GitHub
2. On Railway: **New Project → Deploy from GitHub** → select repo
3. Add **PostgreSQL** plugin on Railway
4. Set environment variables on the service:

| Variable | Value |
|----------|-------|
| `JWT_SECRET` | any long random string |

5. Railway auto-provides `DATABASE_URL`, `PGUSER`, `PGPASSWORD`
6. Deploy — data seeds automatically on first boot
7. Set `NEXT_PUBLIC_API_URL=https://your-service.railway.app/api` on Vercel for the frontend

---

## Docker Commands

```bash
docker stop amaclone-db      # Stop
docker start amaclone-db     # Start again after reboot
docker rm amaclone-db        # Remove container
docker logs amaclone-db      # View logs
```
