import { Router } from "express";
import { getDB } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

function shapeTrip(row) {
  const parseJson = (value, fallback) => {
  if (value && typeof value === "object") return value;

  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  return fallback;
};
  return {
    id: String(row.id),
    destination: row.destination,
    days: row.days,
    budget: row.budget,
    interests: parseJson(row.interests, []),
    plan: parseJson(row.plan, []),
    travelDetails: parseJson(row.travel_details, null),
    costEstimate: parseJson(row.cost_estimate, null),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// GET all saved trips
router.get("/", async (req, res, next) => {
  try {
    const [rows] = await getDB().execute(
      `SELECT id, destination, days, budget, interests, plan,
       travel_details, cost_estimate, created_at, updated_at
       FROM trips
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.userId]
    );

    res.json(rows.map(shapeTrip));
  } catch (err) {
    next(err);
  }
});

// SAVE a trip
router.post("/", async (req, res, next) => {
  try {
    const {
      destination,
      days,
      budget = "Mid-range",
      interests = [],
      plan,
      travelDetails = null,
      costEstimate = null,
    } = req.body || {};

    const dayCount = Number(days);

    if (
      typeof destination !== "string" ||
      !destination.trim() ||
      !Number.isInteger(dayCount) ||
      dayCount < 1 ||
      dayCount > 14 ||
      !Array.isArray(plan) ||
      !Array.isArray(interests)
    ) {
      return res.status(400).json({
        error: "Provide a destination, 1–14 days, interests and a plan",
      });
    }

    const [result] = await getDB().execute(
      `INSERT INTO trips
       (user_id, destination, days, budget, interests, plan,
        travel_details, cost_estimate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.userId,
        destination.trim().slice(0, 120),
        dayCount,
        String(budget).slice(0, 40),
        JSON.stringify(interests.slice(0, 12)),
        JSON.stringify(plan),
        travelDetails ? JSON.stringify(travelDetails) : null,
        costEstimate ? JSON.stringify(costEstimate) : null,
      ]
    );

    const [rows] = await getDB().execute(
      `SELECT id, destination, days, budget, interests, plan,
       travel_details, cost_estimate, created_at, updated_at
       FROM trips
       WHERE id = ? AND user_id = ?`,
      [result.insertId, req.userId]
    );

    res.status(201).json(shapeTrip(rows[0]));
  } catch (err) {
    next(err);
  }
});

// DELETE a saved trip
router.delete("/:id", async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({ error: "Invalid trip id" });
    }

    const [result] = await getDB().execute(
      "DELETE FROM trips WHERE id = ? AND user_id = ?",
      [req.params.id, req.userId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ error: "Trip not found" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;