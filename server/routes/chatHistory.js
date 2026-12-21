import { Router } from "express";
import { getDB } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Get all conversations belonging to the logged-in user
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const [rows] = await getDB().execute(
      `SELECT id, title, created_at, updated_at
       FROM chat_sessions
       WHERE user_id = ?
       ORDER BY updated_at DESC`,
      [req.userId]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// Get messages from a specific conversation
router.get("/:sessionId", requireAuth, async (req, res, next) => {
  try {
    const [sessions] = await getDB().execute(
      "SELECT id FROM chat_sessions WHERE id = ? AND user_id = ?",
      [req.params.sessionId, req.userId]
    );

    if (!sessions.length) {
      return res.status(404).json({ error: "Conversation not found." });
    }

    const [messages] = await getDB().execute(
      `SELECT id, role, message, created_at
       FROM chat_messages
       WHERE session_id = ?
       ORDER BY created_at ASC, id ASC`,
      [req.params.sessionId]
    );

    res.json({ sessionId: req.params.sessionId, messages });
  } catch (err) {
    next(err);
  }
});

// Delete a conversation
router.delete("/:sessionId", requireAuth, async (req, res, next) => {
  try {
    const [result] = await getDB().execute(
      "DELETE FROM chat_sessions WHERE id = ? AND user_id = ?",
      [req.params.sessionId, req.userId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ error: "Conversation not found." });
    }

    res.json({ message: "Conversation deleted successfully." });
  } catch (err) {
    next(err);
  }
});

export default router;