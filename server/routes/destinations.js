import { Router } from "express";
import { destinations } from "../data/destinations.js";

const router = Router();

// GET /api/destinations?q=kyoto&tag=City
router.get("/", (req, res) => {
  const q = (req.query.q || "").toString().toLowerCase();
  const tag = req.query.tag;
  res.json(
    destinations.filter(
      (d) => (!tag || d.tag === tag) && `${d.name} ${d.country}`.toLowerCase().includes(q)
    )
  );
});

router.get("/:id", (req, res) => {
  const d = destinations.find((x) => x.id === Number(req.params.id));
  d ? res.json(d) : res.status(404).json({ error: "Destination not found" });
});

export default router;
