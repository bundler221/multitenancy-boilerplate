# SaaS Multitenant Web App - NestJS + Next.js + Keycloak

**Version:** 1.0  
**Architecture:** Single Realm, Multiple Clients (Soft Multi-Tenancy)

## Overview

This is a complete SaaS multitenant application using:
- **Backend:** NestJS (TypeScript) with Prisma ORM
- **Frontend:** Next.js 14+ (App Router)
- **Database:** PostgreSQL
- **Auth:** Keycloak (Single Realm: `saas`, Multiple Clients per Tenant)

## Architecture

- **Tenant Resolution:** Subdomain-based (tenantA.example.com) or path-based (/t/tenantA)
- **Authentication:** Keycloak OIDC with separate client per tenant
- **Data Isolation:** Row-level via `tenant_id` column
- **Shared Users:** Single user pool in Keycloak realm

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- PostgreSQL 15+

### 1. Start Infrastructure

```bash
docker-compose up -d
```

This starts:
- PostgreSQL (app database)
- PostgreSQL (Keycloak database)
- Keycloak server

### 2. Configure Keycloak

1. Access Keycloak: http://localhost:8080/auth
2. Login with admin/admin
3. Create realm: `saas`
4. Create clients: `tenantA-app`, `tenantB-app`
5. Configure redirect URIs for each client

### 3. Setup Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

Backend runs on: http://localhost:4000

### 4. Setup Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend runs on: http://localhost:3000

## Project Structure

```
.
├── backend/          # NestJS API
├── frontend/         # Next.js UI
├── docker/           # Docker configs
├── docs/             # Documentation
└── docker-compose.yml
```

## Key Features

- ✅ Tenant-aware routing and middleware
- ✅ Keycloak JWT validation with JWKS
- ✅ Role-based access control
- ✅ Row-level data isolation
- ✅ Secure token handling
- ✅ Docker development environment
- ✅ Database migrations and seeding
- ✅ Comprehensive error handling

## Security Notes

- All tokens validated via JWKS
- HttpOnly secure cookies for token storage
- Rate limiting per tenant
- SQL injection protection via Prisma
- CORS configured per environment

## Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## Deployment

See `docs/DEPLOYMENT.md` for production deployment guide.

## License

MIT
