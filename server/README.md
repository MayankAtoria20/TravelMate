# TravelMate API (MySQL)

Express API for the TravelMate React application. Data is stored in MySQL using `mysql2`; MongoDB/Mongoose are not used.

## Requirements
- Node.js 18+
- MySQL 8.0+ (or a compatible MySQL server)

## Local setup
1. Create the database in MySQL:
   ```sql
   CREATE DATABASE travelmate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
   Alternatively import `schema.sql` (it creates the database and tables).
2. Copy `.env.example` to `.env` and set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, and a strong `JWT_SECRET`. Add `GEMINI_API_KEY` for AI-generated itineraries; without it the API uses its built-in template itinerary.
3. Install and start:
   ```bash
   npm install
   npm run dev
   ```
   The API creates the `users` and `trips` tables automatically at startup if they do not exist.
4. Check `http://localhost:5000/api/health`.

## API
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/destinations`, `GET /api/destinations/:id`
- `POST /api/itinerary`
- `GET /api/weather?destination=...&days=...`
- Authenticated: `GET /api/trips`, `POST /api/trips`, `DELETE /api/trips/:id`

Trip plans and interests are stored in MySQL JSON columns. SQL statements use placeholders to avoid SQL injection. Trip reads/deletes are scoped to the authenticated user.

## Deployment
Use a managed MySQL service (for example, a MySQL instance from your hosting provider or a compatible external database). Set the `DB_*` variables in the API host's environment settings. Do not commit `.env` or expose database credentials in the frontend. `CLIENT_ORIGIN` must contain the deployed frontend origin.
