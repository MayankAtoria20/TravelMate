import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDB } from "../db.js";
import { validateRegistration } from "../services/validate.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const limiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 20 });
const publicUser = (row) => ({ id: String(row.id), name: row.name, email: row.email, createdAt: row.created_at });
const sign = (user) => jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", limiter, async (req, res, next) => {
  try {
    const errors = validateRegistration(req.body);
    if (errors.length) return res.status(400).json({ error: errors[0] });
    const db = getDB();
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(req.body.password, 12);
    try {
      const [result] = await db.execute(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
        [name, email, passwordHash]
      );
      const user = { id: result.insertId, name, email };
      res.status(201).json({ token: sign(user), user: { ...user, id: String(user.id) } });
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "An account with this email already exists" });
      throw err;
    }
  } catch (err) { next(err); }
});

router.post("/login", limiter, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password are required" });
    }
    const [rows] = await getDB().execute(
      "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()]
    );
    const row = rows[0];
    const ok = row && await bcrypt.compare(password, row.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid email or password" });
    const user = publicUser(row);
    res.json({ token: sign(user), user });
  } catch (err) { next(err); }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await getDB().execute(
      "SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1", [req.userId]
    );
    if (!rows[0]) return res.status(401).json({ error: "Please log in" });
    res.json(publicUser(rows[0]));
  } catch (err) { next(err); }
});

export default router;
