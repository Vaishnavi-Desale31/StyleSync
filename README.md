# StyleSync

A fashion e-commerce backend built with **Java 21, Spring Boot and PostgreSQL**, with a simple HTML/JavaScript storefront and admin panel.

**Live Demo:** [stylesync-t7r2.onrender.com](https://stylesync-t7r2.onrender.com)
*The first load can take about a minute because the free server sleeps when idle.*

> **Status:** work in progress. There is no AI feature yet. The project was renamed from *StyleSync-AI* to *StyleSync*, and AI-based style suggestions are a future plan.

## Features

- **Accounts and security:** registration, login with JWT, Spring Security, `USER` and `ADMIN` roles, forgot/reset password.
- **Catalogue:** products and categories, search, sorting, paging, and deactivating products instead of deleting them. Only admins can change the catalogue.
- **Cart and wishlist:** per-user cart and wishlist.
- **Checkout:** Cash on Delivery, Buy Now, Razorpay (test mode), and a demo/mock payment for local development.
- **Delivery address snapshot:** the customer picks a saved address at checkout. The address and customer details are copied onto the order, so editing or deleting the saved address later never changes an existing order.
- **Order management:** order history, cancellation, status history, and an admin screen to move orders through `PLACED → CONFIRMED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED`.
- **Price comparison:** price offers per product from different platforms (demo data).
- **Money handling:** `BigDecimal` for all amounts, and the server always takes prices from the database, never from the client.

## Screenshots

### Landing Page
![Landing page](docs/screenshots/front.png)

### Home / Product Listing
![Home page](docs/screenshots/home.png)

### Product Details
![Product details](docs/screenshots/product.png)

### Cart
![Cart](docs/screenshots/cart.png)

### Checkout - Cash on Delivery
![Checkout COD](docs/screenshots/checkout-cod.png)

### Checkout - Demo Payment
![Checkout demo payment](docs/screenshots/checkout-demo-payment.png)

### My Orders
![My orders](docs/screenshots/my-orders.png)

### Admin - Order Status
![Admin orders](docs/screenshots/admin-orders.png)

## Tech stack

Java 21, Spring Boot 4, Spring Data JPA / Hibernate, Spring Security, JWT (jjwt), PostgreSQL, Razorpay Java SDK, JUnit 5, Mockito, Maven. Deployed on Render.

## Run it locally

**You need:** JDK 21 and PostgreSQL.

### 1. Create the database

```sql
CREATE DATABASE stylesync_ai;
```

### 2. Set environment variables

This repo never stores secrets.

| Variable | Purpose |
|---|---|
| `DB_PASSWORD` | PostgreSQL password for user `postgres` |
| `JWT_SECRET` | Base64 secret used to sign JWTs |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay **test** keys (optional) |
| `APP_DEMO_PAYMENT_ENABLED` | `true` to enable the demo payment button |
| `APP_BASE_URL` | Public site address used in password reset links (default `http://localhost:8080`; set it on your host, e.g. Render) |

PowerShell example:

```powershell
$env:DB_PASSWORD = "your-db-password"
$env:JWT_SECRET  = "your-base64-secret"
```

### 3. Start the app

The `dev` profile seeds demo products:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

### 4. Open the site

Open `http://localhost:8080/register.html`, create an account, then log in.

### Testing password reset

Emails are not sent yet. On the login page click **Forgot password?**, enter your email, then copy the `/resetpassword.html?token=...` link from the application log (console) and open it in your browser. Reset links expire after 30 minutes and work only once.

### Making an admin

Registration always creates a `USER`. To create an admin, promote an account in the database:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'you@example.com';
```

Log in again, then open `http://localhost:8080/admin.html`.

## Run the tests

The integration tests need PostgreSQL and a database named `stylesync_ai_test`.

```powershell
$env:DB_PASSWORD = "your-db-password"
.\mvnw.cmd test
```

## Main API endpoints

All endpoints except `/api/auth/**` need `Authorization: Bearer <token>`. Product reads are open to any logged-in user; changing products or categories needs the `ADMIN` role.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| Account | `GET/PUT /api/account/profile`, `PUT /api/account/password`, `GET/POST /api/account/addresses`, `PUT/DELETE /api/account/addresses/{id}` |
| Products | `GET /api/products`, `/active`, `/search`, `/page`, `/sort`, `/category/{id}`, `/{id}`; admin: `POST`, `PUT`, `DELETE`, `PATCH /{id}/reactivate` |
| Cart | `POST /api/cart`, `GET /api/cart/{cartId}`, `POST/PUT/DELETE /api/cart/{cartId}/items...` |
| Orders | `POST /api/orders/cod/{cartId}`, `POST /api/orders/buy-now`, `GET /api/orders`, `GET /api/orders/{id}`, `POST /api/orders/{id}/cancel` |
| Payments | `POST /api/payments/razorpay/orders/{cartId}`, `POST /api/payments/razorpay/verify`; dev only: `/api/payments/demo/...`, `/api/payments/mock/...` |
| Admin | `GET /api/admin/orders`, `PATCH /api/admin/orders/{id}/status` |

### Checkout request body

Cart checkout (COD, Razorpay, demo) takes the delivery address:

```json
{ "addressId": 7 }
```

Buy Now takes the product too:

```json
{ "productId": 5, "quantity": 2, "addressId": 7 }
```

A missing `addressId` returns **400**. An address that does not exist or belongs to another user returns **404**.

## Known limitations and next steps

- Password reset emails are not sent yet. The reset link is only written to the application log.
- More tests are needed for account/address management, admin order management and the password reset flow.
- AI-based style suggestions are planned but not built.

## Author

**Vaishnavi Desale**, Java Backend Developer
GitHub: [Vaishnavi-Desale31](https://github.com/Vaishnavi-Desale31)