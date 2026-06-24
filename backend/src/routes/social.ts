import { Router } from "express";

export const socialRouter = Router();

socialRouter.get("/demo", (_request, response) => {
  response.json({
    friends: [
      { id: "friend-1", pseudo: "Mara", xp: 420, language: "Luxembourgeois" },
      { id: "friend-2", pseudo: "Jonas", xp: 340, language: "Luxembourgeois" },
      { id: "friend-3", pseudo: "Samira", xp: 280, language: "Breton à venir" }
    ],
    leaderboard: [
      { rank: 1, pseudo: "Vous", xp: 560 },
      { rank: 2, pseudo: "Mara", xp: 420 },
      { rank: 3, pseudo: "Jonas", xp: 340 }
    ],
    challenges: [
      { id: "challenge-1", title: "10 mots utiles au café", status: "demo" }
    ]
  });
});

socialRouter.post("/challenges", (request, response) => {
  response.status(201).json({ id: `demo-${Date.now()}`, title: request.body.title ?? "Défi local", status: "created" });
});
