import "dotenv/config"; // must stay first so env vars load before other modules read them
import app from "./app.js";
import { connectDB } from "./db.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error("Could not start: set JWT_SECRET (at least 16 characters) in .env");
  process.exit(1);
}

const port = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(port, () => console.log(`TravelMate API running on http://localhost:${port}`)))
  .catch((err) => { console.error("Could not start:", err.message); process.exit(1); });
