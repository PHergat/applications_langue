import type { Unit } from "../types/content";

export function nextLesson(units: Unit[], completedLessons: string[]) {
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      if (!completedLessons.includes(lesson.id)) return { unit, lesson };
    }
  }
  return null;
}

export function lessonIsUnlocked(units: Unit[], lessonId: string, completedLessons: string[]) {
  const flat = units.flatMap((unit) => unit.lessons);
  const index = flat.findIndex((lesson) => lesson.id === lessonId);
  if (index <= 0) return true;
  return completedLessons.includes(flat[index - 1].id);
}

export function unitProgress(unit: Unit, completedLessons: string[]) {
  return Math.round((unit.lessons.filter((lesson) => completedLessons.includes(lesson.id)).length / unit.lessons.length) * 100);
}
