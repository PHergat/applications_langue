import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { initDatabase } from "./db/database.js";
import { languageRouter } from "./routes/languages.js";
import { socialRouter } from "./routes/social.js";
import { usersRouter } from "./routes/users.js";
import { statisticsRouter } from "./routes/statistics.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT ?? 4000);

initDatabase();

app.use(cors());
app.use(express.json());
app.use("/api/languages", languageRouter);
app.use("/api/users", usersRouter);
app.use("/api/social", socialRouter);
app.use("/api/statistics", statisticsRouter);

const frontendDist = path.resolve(__dirname, "../../frontend/dist");
app.use(express.static(frontendDist));
app.get("*", (_request, response) => {
  response.sendFile(path.join(frontendDist, "index.html"), (error) => {
    if (error) response.status(404).json({ message: "Frontend not built. Run npm run dev for development." });
  });
});

app.listen(port, () => {
  console.log(`Langues d'ici API listening on http://localhost:${port}`);
});
