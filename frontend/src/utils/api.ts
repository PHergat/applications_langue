import type { CultureCard, LanguageSummary, PlacementQuestion, Unit } from "../types/content";

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) throw new Error(`API error ${response.status}`);
  return response.json() as Promise<T>;
}

export const api = {
  languages: () => getJson<LanguageSummary[]>("/languages"),
  roadmap: (languageId: string) => getJson<Unit[]>(`/languages/${languageId}/roadmap`),
  culture: (languageId: string) => getJson<CultureCard[]>(`/languages/${languageId}/culture`),
  placement: (languageId: string) => getJson<PlacementQuestion[]>(`/languages/${languageId}/placement-test`),
  social: () => getJson<{ friends: unknown[]; leaderboard: unknown[]; challenges: unknown[] }>("/social/demo")
};
