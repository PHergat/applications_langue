import fs from "node:fs/promises";
import path from "node:path";

const contentRoot = path.resolve(process.cwd(), "../content/languages");

async function readJson<T>(...parts: string[]): Promise<T> {
  const file = await fs.readFile(path.join(contentRoot, ...parts), "utf-8");
  return JSON.parse(file) as T;
}

export async function listLanguages() {
  const dirs = await fs.readdir(contentRoot, { withFileTypes: true });
  const languages = [];
  for (const dir of dirs.filter((entry) => entry.isDirectory())) {
    try {
      languages.push(await readJson(dir.name, "metadata.json"));
    } catch {
      // Planned language folders may only include their README in V1.
    }
  }
  return languages;
}

export async function getLanguage(languageId: string) {
  return readJson(languageId, "language.json");
}

export async function getRoadmap(languageId: string) {
  const roadmap = await readJson<{ units: { file: string }[] }>(languageId, "roadmap.json");
  return Promise.all(roadmap.units.map((unit) => readJson(languageId, "units", unit.file)));
}

export async function getCulture(languageId: string) {
  return readJson(languageId, "culture", "culture-cards.json");
}

export async function getPlacementTest(languageId: string) {
  return readJson(languageId, "placement-test.json");
}
