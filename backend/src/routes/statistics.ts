import { Router } from "express";
import { getDatabase } from "../db/database.js";

export const statisticsRouter = Router();

statisticsRouter.get("/:userId", (request, response) => {
  const rows = getDatabase().prepare("SELECT lesson_id, score, xp, completed_at FROM lesson_progress WHERE user_id = ?").all(request.params.userId);
  response.json({ lessons: rows });
});
