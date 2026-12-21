import { Router } from "express";
import { getDB } from "../db.js";
import { optionalAuth } from "../middleware/auth.js";

const router = Router();

const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

router.post("/", optionalAuth, async (req, res) => {
  try {
    const { message, history = [], sessionId = null } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    if (message.length > 2000) {
      return res.status(400).json({ error: "Message is too long." });
    }

    if (!Array.isArray(history) || history.length > 10) {
      return res.status(400).json({ error: "Invalid chat history." });
    }

    const key = process.env.GEMINI_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "Gemini API is not configured.",
      });
    }

    const contents = [
      {
        role: "user",
        parts: [{
          text: "You are TravelMate AI, a helpful travel assistant. Answer questions about destinations, hotels, budgets, transportation, sightseeing and travel planning. Give practical, clear suggestions. Do not invent current hotel prices, availability or opening hours. Clearly mention when information needs verification."
        }]
      },
      ...history.map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: String(item.text || "").slice(0, 2000) }]
      })),
      {
        role: "user",
        parts: [{ text: message.trim() }]
      }
    ];

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800
          }
        }),
        signal: AbortSignal.timeout(30000)
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.status);

      return res.status(502).json({
        error: "AI service is temporarily unavailable."
      });
    }

    const data = await response.json();

    const reply = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: "No response received from AI."
      });
    }

    let savedSessionId = null;

    // Save conversation only for logged-in users
    if (req.userId) {
      const connection = await getDB().getConnection();

      try {
        await connection.beginTransaction();

        if (sessionId) {
          const [sessions] = await connection.execute(
            "SELECT id FROM chat_sessions WHERE id = ? AND user_id = ?",
            [sessionId, req.userId]
          );

          if (!sessions.length) {
            await connection.rollback();

            return res.status(404).json({
              error: "Conversation not found."
            });
          }

          savedSessionId = sessions[0].id;
        } else {
          const title = message.trim().slice(0, 60);

          const [result] = await connection.execute(
            "INSERT INTO chat_sessions (user_id, title) VALUES (?, ?)",
            [req.userId, title]
          );

          savedSessionId = result.insertId;
        }

        await connection.execute(
          `INSERT INTO chat_messages (session_id, role, message)
           VALUES (?, 'user', ?), (?, 'assistant', ?)`,
          [savedSessionId, message.trim(), savedSessionId, reply]
        );

        await connection.execute(
          "UPDATE chat_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?",
          [savedSessionId]
        );

        await connection.commit();

      } catch (dbError) {
        await connection.rollback();
        throw dbError;
      } finally {
        connection.release();
      }
    }

    res.json({
      reply,
      sessionId: savedSessionId
    });

  } catch (error) {
    console.error("Chat error:", error.message);

    res.status(500).json({
      error: "Unable to process your message."
    });
  }
});

export default router;
