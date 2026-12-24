# Day 10 — Secure Multi-Role API Foundation

`day10-auth-rbac-api` is an educational NestJS 11 API with strict TypeScript, PostgreSQL 16, Prisma 7, JWT authentication, refresh-token session rotation, and resource-aware RBAC.

## What is included

- Feature modules for authentication, users, roles, permissions, sessions, and projects.
- Repository-backed persistence with Prisma and PostgreSQL migrations.
- Argon2id password hashing; access tokens are short-lived JWTs and refresh tokens are stored only as SHA-256 digests.
- HttpOnly refresh-token cookies, a signed double-submit CSRF token, refresh rotation, replay detection, logout, and logout-all.
- `ADMIN`, `MANAGER`, and `USER` roles with seeded permissions and ownership/membership checks.
- Validation, consistent JSON envelopes, centralized exceptions, Helmet, configurable CORS, and throttling.
- Swagger/OpenAPI, Jest unit tests, PostgreSQL-backed integration tests, and learning guides under `docs/`.

## Requirements

- Node.js 20.19 or newer (the project was set up with Node 26).
- Docker Engine with Docker Compose.
- npm.

## Local setup

1. Copy `.env.example` to `.env`. Replace both JWT secrets with independent random values of at least 32 characters. For Windows PowerShell:

   ```powershell
   $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
   $bytes = New-Object byte[] 48
   $rng.GetBytes($bytes)
   [Convert]::ToBase64String($bytes)
   ```

   `REFRESH_COOKIE_SECURE=false` is only for local HTTP development. Set it to `true` behind HTTPS in production.

2. Start the isolated PostgreSQL 16 service:

   ```powershell
   docker compose up -d postgres
   ```

   PostgreSQL is exposed on host port `55440`; its named volume is `day10_postgres_data`.

3. Install and initialize:

   ```powershell
   npm install
   npx prisma generate
   npm run db:migrate
   npm run db:seed
   ```

4. Start the API:

   ```powershell
   npm run start:dev
   ```

   API base URL: `http://localhost:3000/api/v1`; Swagger UI: `http://localhost:3000/api/docs`.

## Bootstrap the first administrator safely

The repeatable seed creates system roles and permissions without creating a default administrator. To bootstrap one, add both `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` to the ignored local `.env`, use a unique secret password of at least 16 characters, then run `npm run db:seed`. Do not put credentials in source control or shared shell history. The seed uses Argon2id and does not change the password of an already-existing account. Remove the bootstrap password from `.env` after the role has been granted.

Public signup always assigns `USER`; extra role fields are rejected. There is intentionally no public role-management endpoint.

## Development and verification commands

```powershell
npm run build
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run test:cov
npm run db:studio
```

`npm run test:e2e` requires the Compose database, migrations, and seed data. More test setup and exercises are in [docs/TESTING_GUIDE.md](./docs/TESTING_GUIDE.md).

## Refresh-token transport and CSRF

Login/signup set the refresh token in an `HttpOnly` cookie scoped to `/api/v1/auth`; JavaScript cannot read it. The API also sets a signed, non-HttpOnly CSRF cookie. Refresh, logout (when a refresh cookie is present), and logout-all require its exact value in `X-CSRF-Token`. The API never returns the refresh token in JSON. Browser clients must send credentials and the CSRF header. Default `SameSite=Strict` reduces cross-site cookie sending; if deployment requires `Lax` or `None`, configure trusted CORS origins, use HTTPS, and review the CSRF and origin model for the deployment. See [docs/JWT_AND_REFRESH_TOKENS.md](./docs/JWT_AND_REFRESH_TOKENS.md).

## Endpoints

All routes are versioned below `/api/v1`. See [docs/API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md) and Swagger for request/response details.

| Area                | Routes                                                                                  |
| ------------------- | --------------------------------------------------------------------------------------- |
| Auth                | `POST /auth/signup`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/logout-all` |
| Users               | `GET/PATCH /users/me`, `GET /users`, `GET /admin/users`, `PATCH /admin/users/:id/roles` |
| Sessions            | `GET /sessions`, `DELETE /sessions/:sessionId`                                          |
| Roles / permissions | `GET /roles`, `GET /permissions`                                                        |
| Projects            | `POST/GET /projects`, `GET/PATCH/DELETE /projects/:id`, `POST /projects/:id/members`    |

## Project learning materials

- [Architecture](./docs/ARCHITECTURE.md)
- [Authentication flow](./docs/AUTHENTICATION_FLOW.md)
- [Authorization and RBAC](./docs/AUTHORIZATION_RBAC.md)
- [JWT and refresh tokens](./docs/JWT_AND_REFRESH_TOKENS.md)
- [Security best practices](./docs/SECURITY_BEST_PRACTICES.md)
- [Database schema](./docs/DATABASE_SCHEMA.md)
- [API documentation](./docs/API_DOCUMENTATION.md)
- [Testing guide](./docs/TESTING_GUIDE.md)
- [Homework](./docs/HOMEWORK.md)
- [Day 10 project audit](./DAY10_PROJECT_AUDIT.md)

## Deliberate scope limits

This educational API does not include email verification, password reset, MFA, audit-event storage, invitations, or a public role-assignment workflow. Production deployments should add operational monitoring, backup/restore procedures, secret management, and reviewed identity lifecycle policies before exposing the service publicly.
