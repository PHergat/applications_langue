export type ExerciseType =
  | "word_order"
  | "multiple_choice"
  | "fill_blank"
  | "matching"
  | "listening"
  | "dictation"
  | "find_error"
  | "dialogue"
  | "culture_quiz";

export type SkillKey = "vocabulary" | "listening" | "writing" | "culture";

export interface LanguageSummary {
  id: string;
  name: string;
  nativeName: string;
  symbol: string;
  region: string;
  description: string;
  availableLevels: string[];
  color: string;
  status: "available" | "planned";
}

export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  answer: string | string[];
  options?: string[];
  pairs?: { left: string; right: string }[];
  words?: string[];
  explanation: string;
  skill: SkillKey;
}

export interface Lesson {
  id: string;
  title: string;
  goal: string;
  xp: number;
  rule?: string;
  vocabulary: { term: string; translation: string; note?: string }[];
  exercises: Exercise[];
  cultureCardId?: string;
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface CultureCard {
  id: string;
  title: string;
  type: string;
  body: string;
  xp: number;
  quiz: Exercise;
}

export interface PlacementQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}
