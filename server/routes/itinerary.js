import { Router } from "express";
import { generateWithGemini } from "../services/gemini.js";

const router = Router();

// Basic plan used when Gemini is unavailable, so the app keeps working.
function templatePlan({ destination, days, interests }) {
  const themes = interests.length ? interests : ["Local highlights"];
  return Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    title: `${themes[i % themes.length]} in ${destination}`,
    items: [
      `Morning: start with a ${themes[i % themes.length].toLowerCase()} stop`,
      "Afternoon: lunch at a local favourite, then explore on foot",
      "Evening: sunset viewpoint and dinner",
    ],
  }));
}

// POST /api/itinerary  { destination, days, budget, interests }
router.post("/", async (req, res) => {
  const destination = String(req.body.destination || "").trim().slice(0, 80);
  const budget = req.body.budget || "Mid-range";
  const interests = Array.isArray(req.body.interests) ? req.body.interests.slice(0, 8).map(String) : [];
  const days = Number(req.body.days);

  if (!destination || !Number.isInteger(days) || days < 1 || days > 14) {
    return res.status(400).json({ error: "Provide a destination and a number of days from 1 to 14" });
  }

  const input = { destination, days, budget, interests };
  try {
    const plan = await generateWithGemini(input);
    res.json({ ...input, plan, source: "gemini" });
  } catch (err) {
    console.error("Gemini failed, using template:", err.message);
    res.json({ ...input, plan: templatePlan(input), source: "template" });
  }
});

export default router;
