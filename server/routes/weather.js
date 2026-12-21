import { Router } from "express";
import { getForecast } from "../services/weather.js";

const router = Router();

// GET /api/weather?destination=Kyoto&days=5
router.get("/", async (req, res) => {
  const destination = String(req.query.destination || "").trim().slice(0, 80);
  const days = Number(req.query.days) || 5;
  if (!destination) return res.status(400).json({ error: "destination is required" });

  try {
    const result = await getForecast(destination, days);
    if (!result) return res.status(404).json({ error: `Could not find "${destination}" on the map` });
    res.json(result);
  } catch (err) {
    console.error("Weather failed:", err.message);
    res.status(502).json({ error: "Weather service is unavailable right now" });
  }
});

export default router;
