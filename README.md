# BatteryWala — Pune Battery Sales, E-Commerce & Service Management Platform

A full-stack, production-ready automotive & inverter battery e-commerce, service booking, and operations management platform built for Pune, Maharashtra.

## Technology Stack
- **Frontend**: React.js (Vite), JavaScript, Bootstrap 5, Custom CSS, React Router v6, Axios, Lucide Icons, Recharts, React Helmet Async
- **Backend**: Java 17, Spring Boot 3.4, Spring Security (JWT + BCrypt), Spring Data JPA, Flyway, OpenCSV, OpenPDF, Razorpay Java SDK, Springdoc OpenAPI
- **Database**: MySQL 8.0

## Project Structure
- `frontend/` — Customer storefront & Admin dashboard React application
- `backend/` — Spring Boot REST API, Flyway SQL migrations, security & integrations
- `.env.example` — Environment variable template

## Setup & Running Locally

### 1. Database & Environment Variables
1. Ensure MySQL 8.0 is running on `localhost:3306`.
2. Copy `.env.example` to `.env` (or export the variables in your shell).
3. Set `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET` (64+ chars), and `ADMIN_INIT_PASSWORD`.
   - On first startup, `AdminBootstrapRunner` creates the initial `ROLE_ADMIN` account using `ADMIN_INIT_EMAIL` and `ADMIN_INIT_PASSWORD` if no admin exists.

### 2. Run Backend
```bash
cd backend
./mvnw spring-boot:run
```
API Documentation (Swagger UI): `http://localhost:8080/swagger-ui.html`

### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Customer Website: `http://localhost:5173`
Admin Login: `http://localhost:5173/admin/login`

## Production Deployment (Vercel + Render + TiDB Cloud)

### 1. Database on TiDB Cloud (Serverless MySQL)
1. Create a free Serverless cluster at [TiDB Cloud](https://tidbcloud.com/) and create database `batterywala`.
2. Copy the JDBC connection string (`jdbc:mysql://<tidb-host>:4000/batterywala?sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3`), username, and password.

### 2. Backend on Render
1. On [Render](https://render.com/), click **New + -> Blueprint** (uses `render.yaml`) or **Web Service** pointing to this GitHub repo (`backend/Dockerfile`).
2. Set environment variables:
   - `DB_URL`: TiDB JDBC URL
   - `DB_USERNAME`: TiDB username
   - `DB_PASSWORD`: TiDB password
   - `JWT_SECRET`: Random 64+ character string
   - `ADMIN_INIT_EMAIL`: `admin@batterywala.local`
   - `ADMIN_INIT_PASSWORD`: Your secure admin password
   - `CORS_ALLOWED_ORIGINS`: Your Vercel frontend URL (e.g. `https://batterywala.vercel.app`)
3. Flyway automatically runs `V1`, `V2`, and `V3` migrations on startup.

### 3. Frontend on Vercel
1. Import this GitHub repo on [Vercel](https://vercel.com/) with **Root Directory** = `frontend`.
2. Set Environment Variable:
   - `VITE_API_BASE_URL`: `https://<your-render-service>.onrender.com/api`
3. Deploy! (`frontend/vercel.json` handles SPA routing automatically.)

