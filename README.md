# TravelMate — MySQL edition

This is your React + Vite frontend and Express backend converted from MongoDB/Mongoose to MySQL. The existing UI, Gemini itinerary generation (with template fallback), destination data, weather service, JWT authentication, and trip-saving endpoints are retained.

## Requirements
- Node.js 18 or newer
- MySQL 8.0 or newer

## 1. Create the MySQL database
Start MySQL (for example, with MySQL Workbench) and run:

```sql
CREATE DATABASE travelmate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

You can instead import `server/schema.sql`, which creates the database and both tables. The backend also creates `users` and `trips` tables automatically on startup after connecting to the database.

## 2. Configure and start the backend

```bash
cd server
npm install
```
Copy `server/.env.example` to `server/.env` and enter your MySQL credentials. Set a long random `JWT_SECRET`. Add a Gemini API key if you want AI-generated itineraries; the built-in itinerary template works without one.

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

## 3. Start the frontend
Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Vite forwards `/api` requests to the backend on port 5000.

## MySQL environment variables

| Variable | Example | Meaning |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | MySQL server host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_USER` | `root` | MySQL username |
| `DB_PASSWORD` | your local password | MySQL password |
| `DB_NAME` | `travelmate` | Database name |
| `DB_CONNECTION_LIMIT` | `10` | Connection pool size |

Never put database credentials in frontend environment variables or commit `.env` files.

## Database design
- `users`: account name, unique email, bcrypt password hash, timestamps.
- `trips`: owner (`user_id`), destination, number of days, budget, interests (JSON), itinerary plan (JSON), timestamps.

The `trips.user_id` foreign key cascades when a user is deleted. Trip endpoints only return or delete trips belonging to the signed-in user. All SQL input values use parameterized queries.

## Important notes
- MongoDB and Mongoose dependencies and models have been removed. The backend now uses `mysql2`.
- This conversion does not automatically copy records from an existing MongoDB database. Existing accounts and trips must be migrated separately if you need to preserve them.
- For deployment, provision a MySQL database and set the `DB_*` variables in your backend host's environment settings. `server/render.yaml` documents the required Render environment variables; Render does not provision the external MySQL database through this file.
