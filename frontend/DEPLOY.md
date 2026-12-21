# Deploying TravelMate

Database: MongoDB Atlas · Backend: Render · Frontend: Vercel

## 1. MongoDB Atlas
1. Create a free cluster and a database user.
2. Network Access: Render's free plan has no fixed IP, so allow `0.0.0.0/0`. The database user's strong password is then your protection.
3. Copy the connection string. Add the database name: `...mongodb.net/travelmate?...`

## 2. Backend on Render (`server/` folder)
1. Push `server/` to GitHub.
2. Render: New > Blueprint, pick the repo (it reads `render.yaml`). Or create a Web Service manually with build `npm install`, start `npm start`.
3. Set environment variables: `MONGODB_URI`, `GEMINI_API_KEY`, and `CLIENT_ORIGIN` (fill in after step 3). `JWT_SECRET` is generated automatically by the blueprint; if you set up manually, create your own long random value.
4. Open `https://<your-service>.onrender.com/api/health`. You should see `{"ok":true}`.

## 3. Frontend on Vercel (`travelMate/` folder)
1. Push `travelMate/` to GitHub and import it in Vercel (framework: Vite).
2. Add the environment variable `VITE_API_URL` = `https://<your-service>.onrender.com/api`
3. Deploy, then copy the Vercel URL.

## 4. Connect them
Set `CLIENT_ORIGIN` on Render to the Vercel URL (no trailing slash). Several origins can be comma-separated. Redeploy the backend.

## Smoke test
Open the site, sign up, generate a trip, save it, reload My trips, then log out and confirm My trips asks you to log in.

## Before you share it widely
- **Accounts:** people sign up with email and password and see only their own trips. Passwords are hashed with bcrypt. Render generates `JWT_SECRET` for you. If you rotate it, everyone has to log in again.
- **Login token storage:** the token is kept in the browser's localStorage, which keeps cross-site hosting simple. If you later add user-generated HTML, move to httpOnly cookies.
- **Not included yet:** password reset and email verification.
- **Free Render sleeps** after inactivity, so the first request can take about 30 seconds.
- Itinerary requests are limited to 20 per visitor per 10 minutes, and login attempts the same, to protect your Gemini quota and slow password guessing.
- The Gemini key lives only on the backend. Never put it in a `VITE_` variable.
