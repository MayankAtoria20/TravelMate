import express from "express";
import cors from "cors";
import destinations from "./routes/destinations.js";
import trips from "./routes/trips.js";
import itinerary from "./routes/itinerary.js";
import weather from "./routes/weather.js";
import auth from "./routes/auth.js";
import chat from "./routes/chat.js";
import { rateLimit } from "./middleware/rateLimit.js";
import chatHistory from "./routes/chatHistory.js";
import costEstimate from "./routes/costEstimate.js";

const app = express();
app.set("trust proxy", 1); // correct client IPs behind Render's proxy

const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((o) => o.trim());
app.use(cors({ origin: origins }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", auth);
app.use("/api/destinations", destinations);
app.use("/api/trips", trips);
// Gemini costs money, so cap requests per visitor: 20 per 10 minutes
app.use("/api/itinerary", rateLimit({ windowMs: 10 * 60 * 1000, max: 20 }), itinerary);
app.use("/api/weather", weather);
app.use("/api/chat", rateLimit({ windowMs: 10 * 60 * 1000, max: 20 }), chat);
app.use("/api/chat-history", chatHistory);
app.use("/api/cost-estimate",
  rateLimit({ windowMs: 10 * 60 * 1000, max: 20 }),
  costEstimate
);

app.use("/api", (_req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

export default app;

