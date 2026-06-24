import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SkillKey } from "../../types/content";

export interface UserProfile {
  pseudo: string;
  avatar: string;
  selectedLanguage: string;
  goal: string;
  level: string;
  xp: number;
  streak: number;
  completedLessons: string[];
  badges: string[];
  wordsMastered: string[];
  attempts: number;
  correct: number;
  skills: Record<SkillKey, number>;
  reviewQueue: Record<string, "mastered" | "review" | "blocked">;
}

interface ProfileState {
  profile: UserProfile;
  setProfile: (patch: Partial<UserProfile>) => void;
  completeLesson: (lessonId: string, xp: number, words: string[], correct: number, attempts: number, skills: Partial<Record<SkillKey, number>>) => void;
  markDifficulty: (exerciseId: string, value: "mastered" | "review" | "blocked") => void;
}

const initialProfile: UserProfile = {
  pseudo: "Explorateur",
  avatar: "LD",
  selectedLanguage: "luxembourgish",
  goal: "10 minutes par jour",
  level: "Débutant",
  xp: 0,
  streak: 1,
  completedLessons: [],
  badges: [],
  wordsMastered: [],
  attempts: 0,
  correct: 0,
  skills: { vocabulary: 8, listening: 4, writing: 3, culture: 6 },
  reviewQueue: {}
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: initialProfile,
      setProfile: (patch) => set((state) => ({ profile: { ...state.profile, ...patch } })),
      completeLesson: (lessonId, xp, words, correct, attempts, skills) =>
        set((state) => {
          const completed = state.profile.completedLessons.includes(lessonId)
            ? state.profile.completedLessons
            : [...state.profile.completedLessons, lessonId];
          const nextWords = Array.from(new Set([...state.profile.wordsMastered, ...words]));
          const nextSkills = { ...state.profile.skills };
          Object.entries(skills).forEach(([key, value]) => {
            nextSkills[key as keyof typeof nextSkills] = Math.min(100, nextSkills[key as keyof typeof nextSkills] + (value ?? 0));
          });
          const nextBadges = new Set(state.profile.badges);
          if (completed.length >= 1) nextBadges.add("Première leçon");
          if (nextWords.length >= 12) nextBadges.add("12 mots utiles");
          if (nextSkills.culture >= 20) nextBadges.add("Curieux local");
          return {
            profile: {
              ...state.profile,
              xp: state.profile.xp + xp,
              completedLessons: completed,
              wordsMastered: nextWords,
              correct: state.profile.correct + correct,
              attempts: state.profile.attempts + attempts,
              badges: Array.from(nextBadges),
              skills: nextSkills
            }
          };
        }),
      markDifficulty: (exerciseId, value) =>
        set((state) => ({ profile: { ...state.profile, reviewQueue: { ...state.profile.reviewQueue, [exerciseId]: value } } }))
    }),
    { name: "langues-dici-profile" }
  )
);
