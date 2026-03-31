# Auth starter (interview scaffold)

Small **Express + PostgreSQL (Sequelize) + JWT (Passport)** API. Use it as a base when you need to add models, controllers, routes, middleware, and validations during a live coding interview.

## What ships

- **Auth**: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me` (JWT)
- **Health**: `GET /healthz`
- **Example protected route**: `GET /api/v1/example/protected/ping` — copy this pattern for new modules

## Layout (copy-paste patterns)

| Area        | Path |
|------------|------|
| Models     | `db/models/` |
| Migrations | `db/migrations/` |
| Controllers| `api/controllers/` |
| Routes     | `api/routes/v1/` — mount in `api/routes/v1/index.js` |
| Middleware | `api/middlewares/` — use `...authorize()` for JWT |
| Validation | `api/validations/` (Celebrate + Joi) |
| Helpers    | `api/helpers/` |

Send JWT as `Authorization: JWT <token>` or `Authorization: Bearer <token>`.

## Setup

1. Copy env: `cp .env.example .env` and set `JWT_SECRET` (and DB credentials).
2. Create DB and run migrations:

   ```bash
   npm install
   npx sequelize-cli db:migrate
   ```

3. Start: `npm run dev`

## Docker

```bash
cp .env.example .env
docker compose up --build
```

Run migrations and (optionally) seeds inside the app container once Postgres is up:

```bash
docker compose exec auth-service npx sequelize-cli db:migrate
docker compose exec auth-service npx sequelize-cli db:seed:all
```

## Default data

The migration creates a **`user`** role. New registrations get that role unless you change `DEFAULT_ROLE_NAME` in `.env`.

### Optional sample seed (roles + users)

After migrations, load extra demo data:

```bash
npm run seed
```

| Role  | Source                          |
|-------|----------------------------------|
| `user`  | Created by migration             |
| `admin` | Added by seeder (if missing)     |

| Email                   | Password     | Role  |
|-------------------------|--------------|-------|
| `demo.user@example.com` | `password12` | user  |
| `admin@example.com`     | `password12` | admin |

Seeder is **idempotent** (safe to run twice). Remove sample data: `npm run seed:undo` (deletes those two users and the `admin` role).

**Do not use these credentials in production.**

## Postman & cURL

Import **`postman/Auth-Starter.postman_collection.json`** into Postman (collection vars: `base_url`, `token`). After **Login** or **Register**, the Tests script saves `token` for **Me** and **Protected ping**.

Copy-paste curls: **`postman/curl-examples.md`**. Optional script (needs `jq`): **`postman/curl-examples.sh`**.

## Local `.env`

A **`.env`** is gitignored; copy from `.env.example` and adjust. For PostgreSQL with **no password**, set `DATABASE_PASSWORD=` (empty) and your macOS username if you use peer auth (`DATABASE_USERNAME=your_mac_username`).
