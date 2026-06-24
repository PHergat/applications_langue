import { Router } from "express";
import { randomUUID } from "node:crypto";
import { getDatabase } from "../db/database.js";

export const usersRouter = Router();

usersRouter.post("/local-profile", (request, response) => {
  const id = randomUUID();
  const payload = {
    pseudo: request.body.pseudo ?? "Explorateur",
    selected_language: request.body.selectedLanguage ?? "luxembourgish",
    level: request.body.level ?? "Débutant",
    goal: request.body.goal ?? "10 minutes par jour"
  };
  getDatabase()
    .prepare("INSERT INTO users (id, pseudo, selected_language, level, goal) VALUES (?, ?, ?, ?, ?)")
    .run(id, payload.pseudo, payload.selected_language, payload.level, payload.goal);
  response.status(201).json({ id, ...payload });
});

usersRouter.post("/:userId/progress", (request, response) => {
  getDatabase()
    .prepare("INSERT OR REPLACE INTO lesson_progress (user_id, lesson_id, score, xp) VALUES (?, ?, ?, ?)")
    .run(request.params.userId, request.body.lessonId, request.body.score ?? 0, request.body.xp ?? 0);
  response.status(204).send();
});
