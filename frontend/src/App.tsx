import { Award, BookOpen, CheckCircle2, Flame, Lock, Play, Send, Sparkles, Trophy, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Metric } from "./components/Metric";
import { ProgressBar } from "./components/ProgressBar";
import { Shell } from "./components/Shell";
import { ExerciseRenderer } from "./features/learning/ExerciseRenderer";
import { useProfileStore } from "./features/profile/store";
import type { CultureCard, Exercise, LanguageSummary, PlacementQuestion, Unit } from "./types/content";
import { api } from "./utils/api";
import { lessonIsUnlocked, nextLesson, unitProgress } from "./utils/progression";

type View = "home" | "onboarding" | "dashboard" | "path" | "lesson" | "culture" | "stats" | "social" | "profile";

const plannedLanguages: LanguageSummary[] = [
  { id: "corsican", name: "Corse", nativeName: "Corsu", symbol: "CO", region: "Corse", description: "Parcours prêt à documenter.", availableLevels: ["À venir"], color: "#4f8b6b", status: "planned" },
  { id: "breton", name: "Breton", nativeName: "Brezhoneg", symbol: "BR", region: "Bretagne", description: "Structure prête pour partenaires.", availableLevels: ["À venir"], color: "#2f5b87", status: "planned" },
  { id: "alsatian", name: "Alsacien", nativeName: "Elsässisch", symbol: "AL", region: "Alsace", description: "Contenu à enrichir.", availableLevels: ["À venir"], color: "#b75f3a", status: "planned" }
];

export function App() {
  const [view, setView] = useState<View>("home");
  const [languages, setLanguages] = useState<LanguageSummary[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [culture, setCulture] = useState<CultureCard[]>([]);
  const [placement, setPlacement] = useState<PlacementQuestion[]>([]);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [lessonCorrect, setLessonCorrect] = useState(0);
  const [lessonDone, setLessonDone] = useState<{ xp: number; score: number; title: string } | null>(null);
  const [placementScore, setPlacementScore] = useState<number | null>(null);
  const { profile, setProfile, completeLesson, markDifficulty } = useProfileStore();

  useEffect(() => {
    Promise.all([api.languages(), api.roadmap(profile.selectedLanguage), api.culture(profile.selectedLanguage), api.placement(profile.selectedLanguage)])
      .then(([languageData, roadmapData, cultureData, placementData]) => {
        setLanguages([...languageData, ...plannedLanguages]);
        setUnits(roadmapData);
        setCulture(cultureData);
        setPlacement(placementData);
      })
      .catch(() => {
        setLanguages(plannedLanguages);
      });
  }, [profile.selectedLanguage]);

  const activeLesson = useMemo(() => units.flatMap((unit) => unit.lessons).find((lesson) => lesson.id === activeLessonId), [units, activeLessonId]);
  const recommended = useMemo(() => nextLesson(units, profile.completedLessons), [units, profile.completedLessons]);

  function startLesson(lessonId?: string) {
    setActiveLessonId(lessonId ?? recommended?.lesson.id ?? units[0]?.lessons[0]?.id ?? null);
    setExerciseIndex(0);
    setLessonCorrect(0);
    setLessonDone(null);
    setView("lesson");
  }

  function answerExercise(exercise: Exercise, correct: boolean) {
    if (correct) setLessonCorrect((count) => count + 1);
    markDifficulty(exercise.id, correct ? "mastered" : "review");
    if (!activeLesson) return;
    if (exerciseIndex + 1 >= activeLesson.exercises.length) {
      const finalCorrect = lessonCorrect + (correct ? 1 : 0);
      const score = Math.round((finalCorrect / activeLesson.exercises.length) * 100);
      const xp = activeLesson.xp + (score === 100 ? 10 : 0);
      completeLesson(
        activeLesson.id,
        xp,
        activeLesson.vocabulary.map((word) => word.term),
        finalCorrect,
        activeLesson.exercises.length,
        { vocabulary: 5, listening: 3, writing: 3, culture: activeLesson.cultureCardId ? 5 : 1 }
      );
      setLessonDone({ xp, score, title: activeLesson.title });
    } else {
      setExerciseIndex((index) => index + 1);
    }
  }

  return (
    <Shell view={view} setView={setView}>
      {view === "home" && <Home languages={languages} onStart={() => setView("onboarding")} />}
      {view === "onboarding" && <Onboarding languages={languages} placement={placement} placementScore={placementScore} setPlacementScore={setPlacementScore} onDone={() => setView("dashboard")} />}
      {view === "dashboard" && <Dashboard units={units} recommended={recommended} onContinue={() => startLesson()} setView={setView} />}
      {view === "path" && <LearningPath units={units} onStart={startLesson} />}
      {view === "lesson" && activeLesson && !lessonDone && (
        <Lesson lesson={activeLesson} index={exerciseIndex} onAnswer={answerExercise} />
      )}
      {view === "lesson" && lessonDone && <LessonResult result={lessonDone} onContinue={() => setView("path")} />}
      {view === "culture" && <Culture cards={culture} />}
      {view === "stats" && <Stats units={units} />}
      {view === "social" && <Social />}
      {view === "profile" && <Profile languages={languages} setProfile={setProfile} />}
    </Shell>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-7xl px-4 py-8 pb-28 md:pb-10">{children}</div>;
}

function Home({ languages, onStart }: { languages: LanguageSummary[]; onStart: () => void }) {
  return (
    <div>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 30% 20%, #f7d77a 0, transparent 26%), radial-gradient(circle at 80% 40%, #8dbf74 0, transparent 30%)" }} />
        <div className="relative mx-auto grid min-h-[78vh] max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-bold">Luxembourgeois pilote, autres langues prêtes</p>
            <h1 className="max-w-3xl text-5xl font-black leading-tight sm:text-7xl">Langues d'ici</h1>
            <p className="mt-5 max-w-2xl text-xl text-white/80">Un parcours d'apprentissage culturel, social et progressif pour les langues régionales et territoriales.</p>
            <button onClick={onStart} className="mt-8 inline-flex items-center gap-3 rounded-full bg-butter px-6 py-4 font-black text-ink shadow-soft"><Play size={20} /> Commencer</button>
          </div>
          <div className="grid gap-3">
            {(languages.length ? languages : plannedLanguages).slice(0, 4).map((language) => (
              <div key={language.id} className="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur">
                <div className="flex items-center justify-between"><h2 className="text-xl font-black">{language.name}</h2><span className="rounded-full bg-white/15 px-3 py-1 text-sm">{language.status === "available" ? "Disponible" : "Prévu"}</span></div>
                <p className="mt-1 text-white/70">{language.nativeName} - {language.region}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Onboarding({ languages, placement, placementScore, setPlacementScore, onDone }: { languages: LanguageSummary[]; placement: PlacementQuestion[]; placementScore: number | null; setPlacementScore: (score: number) => void; onDone: () => void }) {
  const { profile, setProfile } = useProfileStore();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  function score() {
    const points = placement.filter((question) => answers[question.id] === question.answer).length;
    setPlacementScore(points);
    setProfile({ level: points >= 3 ? "A1 en consolidation" : "Débutant" });
  }
  return (
    <Page>
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <section className="rounded-lg bg-white p-6 shadow-soft">
          <h1 className="text-3xl font-black">Votre départ</h1>
          <label className="mt-5 block text-sm font-bold">Pseudo</label>
          <input className="mt-2 w-full rounded-lg border border-ink/10 bg-cloud px-4 py-3" value={profile.pseudo} onChange={(event) => setProfile({ pseudo: event.target.value })} />
          <label className="mt-4 block text-sm font-bold">Langue</label>
          <select className="mt-2 w-full rounded-lg border border-ink/10 bg-cloud px-4 py-3" value={profile.selectedLanguage} onChange={(event) => setProfile({ selectedLanguage: event.target.value })}>
            {languages.filter((language) => language.status === "available").map((language) => <option key={language.id} value={language.id}>{language.name}</option>)}
          </select>
          <label className="mt-4 block text-sm font-bold">Objectif</label>
          <select className="mt-2 w-full rounded-lg border border-ink/10 bg-cloud px-4 py-3" value={profile.goal} onChange={(event) => setProfile({ goal: event.target.value })}>
            <option>10 minutes par jour</option>
            <option>3 leçons par semaine</option>
            <option>Objectif frontalier express</option>
          </select>
        </section>
        <section className="rounded-lg bg-white p-6 shadow-soft">
          <h2 className="text-2xl font-black">Test de niveau rapide</h2>
          <div className="mt-4 grid gap-4">
            {placement.map((question) => (
              <div key={question.id} className="rounded-lg bg-cloud p-4">
                <p className="font-black">{question.prompt}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {question.options.map((option) => <button key={option} onClick={() => setAnswers({ ...answers, [question.id]: option })} className={`rounded-full px-4 py-2 font-bold ${answers[question.id] === option ? "bg-butter" : "bg-white"}`}>{option}</button>)}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="rounded-full bg-ink px-5 py-3 font-black text-white" onClick={score}>Corriger</button>
            <button className="rounded-full bg-meadow px-5 py-3 font-black text-ink" onClick={onDone}>Entrer</button>
            {placementScore !== null && <span className="rounded-full bg-butter px-4 py-3 font-black">Score {placementScore}/{placement.length}</span>}
          </div>
        </section>
      </div>
    </Page>
  );
}

function Dashboard({ units, recommended, onContinue, setView }: { units: Unit[]; recommended: ReturnType<typeof nextLesson>; onContinue: () => void; setView: (view: View) => void }) {
  const { profile } = useProfileStore();
  const rate = profile.attempts ? Math.round((profile.correct / profile.attempts) * 100) : 0;
  return (
    <Page>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-lg bg-white p-6 shadow-soft">
          <p className="font-bold text-moss">Moien, {profile.pseudo}</p>
          <h1 className="mt-2 text-4xl font-black">Continuez avec {recommended?.lesson.title ?? "la révision culturelle"}</h1>
          <p className="mt-3 max-w-2xl text-ink/70">{recommended?.lesson.goal ?? "Toutes les leçons de démonstration sont terminées. Les prochains contenus peuvent être ajoutés via /content."}</p>
          <button onClick={onContinue} className="mt-6 inline-flex items-center gap-3 rounded-full bg-ink px-6 py-4 font-black text-white"><Play size={20} /> Continuer</button>
        </section>
        <section className="grid grid-cols-2 gap-3">
          <Metric label="XP" value={profile.xp} accent="bg-butter/70" />
          <Metric label="Série" value={`${profile.streak} j`} />
          <Metric label="Réussite" value={`${rate}%`} />
          <Metric label="Mots maîtrisés" value={profile.wordsMastered.length} accent="bg-meadow/30" />
        </section>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {units.map((unit) => <button key={unit.id} onClick={() => setView("path")} className="rounded-lg bg-white p-5 text-left shadow-sm"><h2 className="font-black">{unit.title}</h2><p className="mt-1 text-sm text-ink/60">{unit.description}</p><div className="mt-4"><ProgressBar value={unitProgress(unit, profile.completedLessons)} /></div></button>)}
      </div>
    </Page>
  );
}

function LearningPath({ units, onStart }: { units: Unit[]; onStart: (lessonId: string) => void }) {
  const { profile } = useProfileStore();
  return (
    <Page>
      <h1 className="text-4xl font-black">Chemin d'apprentissage</h1>
      <div className="path-line mt-8 grid gap-8">
        {units.map((unit, unitIndex) => (
          <section key={unit.id} className="rounded-lg bg-white p-5 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div><p className="font-bold text-moss">Unité {unitIndex + 1}</p><h2 className="text-2xl font-black">{unit.title}</h2><p className="text-ink/65">{unit.description}</p></div>
              <ProgressBar value={unitProgress(unit, profile.completedLessons)} />
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {unit.lessons.map((lesson) => {
                const unlocked = lessonIsUnlocked(units, lesson.id, profile.completedLessons);
                const done = profile.completedLessons.includes(lesson.id);
                return (
                  <button key={lesson.id} disabled={!unlocked} onClick={() => onStart(lesson.id)} className={`rounded-lg border p-4 text-left transition ${done ? "border-meadow bg-meadow/20" : unlocked ? "border-ink/10 bg-cloud hover:border-ink" : "border-ink/5 bg-ink/5 opacity-60"}`}>
                    <div className="mb-3 flex items-center justify-between">{done ? <CheckCircle2 /> : unlocked ? <BookOpen /> : <Lock />}<span className="font-black">{lesson.xp} XP</span></div>
                    <h3 className="font-black">{lesson.title}</h3>
                    <p className="mt-1 text-sm text-ink/65">{lesson.goal}</p>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}

function Lesson({ lesson, index, onAnswer }: { lesson: Unit["lessons"][number]; index: number; onAnswer: (exercise: Exercise, correct: boolean) => void }) {
  const exercise = lesson.exercises[index];
  return (
    <Page>
      <div className="mx-auto mb-5 max-w-3xl"><ProgressBar value={Math.round((index / lesson.exercises.length) * 100)} label={lesson.title} />{lesson.rule && <p className="mt-3 rounded-lg bg-butter/50 p-3 font-semibold">{lesson.rule}</p>}</div>
      <ExerciseRenderer exercise={exercise} onAnswered={(correct) => onAnswer(exercise, correct)} />
    </Page>
  );
}

function LessonResult({ result, onContinue }: { result: { xp: number; score: number; title: string }; onContinue: () => void }) {
  return (
    <Page>
      <section className="mx-auto max-w-xl rounded-lg bg-white p-8 text-center shadow-soft">
        <Trophy className="mx-auto text-clay" size={52} />
        <h1 className="mt-4 text-4xl font-black">{result.title} terminé</h1>
        <p className="mt-2 text-xl font-bold">Score {result.score}% - {result.xp} XP gagnés</p>
        <p className="mt-3 text-ink/65">Les erreurs sont ajoutées à la file de révision simple pour revenir plus vite dans les prochaines sessions.</p>
        <button onClick={onContinue} className="mt-6 rounded-full bg-ink px-6 py-4 font-black text-white">Continuer</button>
      </section>
    </Page>
  );
}

function Culture({ cards }: { cards: CultureCard[] }) {
  return (
    <Page>
      <h1 className="text-4xl font-black">Culture dans le parcours</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <article key={card.id} className="rounded-lg bg-white p-5 shadow-sm">
            <p className="font-bold uppercase text-clay">{card.type}</p>
            <h2 className="mt-1 text-2xl font-black">{card.title}</h2>
            <p className="mt-3 text-ink/70">{card.body}</p>
            <div className="mt-4 rounded-lg bg-cloud p-4"><p className="font-black">{card.quiz.prompt}</p><p className="mt-1 text-sm text-ink/65">{card.quiz.explanation}</p></div>
          </article>
        ))}
      </div>
    </Page>
  );
}

function Stats({ units }: { units: Unit[] }) {
  const { profile } = useProfileStore();
  const totalLessons = units.flatMap((unit) => unit.lessons).length || 1;
  return (
    <Page>
      <h1 className="text-4xl font-black">Statistiques</h1>
      <div className="mt-6 grid gap-3 md:grid-cols-4">
        <Metric label="XP total" value={profile.xp} />
        <Metric label="Leçons terminées" value={`${profile.completedLessons.length}/${totalLessons}`} />
        <Metric label="Série actuelle" value={`${profile.streak} jour`} />
        <Metric label="Taux de réussite" value={`${profile.attempts ? Math.round((profile.correct / profile.attempts) * 100) : 0}%`} />
      </div>
      <section className="mt-6 rounded-lg bg-white p-6 shadow-soft">
        <h2 className="text-2xl font-black">Progression par compétence</h2>
        <div className="mt-5 grid gap-4">
          <ProgressBar label="Vocabulaire" value={profile.skills.vocabulary} />
          <ProgressBar label="Compréhension orale" value={profile.skills.listening} />
          <ProgressBar label="Écriture" value={profile.skills.writing} />
          <ProgressBar label="Culture" value={profile.skills.culture} />
        </div>
      </section>
      <section className="mt-6 rounded-lg bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-black">Badges</h2>
        <div className="mt-4 flex flex-wrap gap-2">{(profile.badges.length ? profile.badges : ["Badge à débloquer"]).map((badge) => <span key={badge} className="inline-flex items-center gap-2 rounded-full bg-butter px-4 py-2 font-bold"><Award size={17} /> {badge}</span>)}</div>
      </section>
    </Page>
  );
}

function Social() {
  const friends = ["Mara", "Jonas", "Samira"];
  return (
    <Page>
      <h1 className="text-4xl font-black">Social</h1>
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <section className="rounded-lg bg-white p-5 shadow-sm"><h2 className="flex items-center gap-2 text-2xl font-black"><Users /> Amis</h2>{friends.map((friend, index) => <div key={friend} className="mt-3 flex items-center justify-between rounded-lg bg-cloud p-3"><span className="font-bold">{friend}</span><span>{420 - index * 80} XP</span></div>)}</section>
        <section className="rounded-lg bg-white p-5 shadow-sm"><h2 className="text-2xl font-black">Défi local</h2><p className="mt-2 text-ink/65">Mini-défi asynchrone simulé pour préparer les routes réelles.</p><button className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white"><Send size={17} /> Lancer un défi</button></section>
        <section className="rounded-lg bg-white p-5 shadow-sm"><h2 className="text-2xl font-black">Classement</h2>{["Vous", "Mara", "Jonas"].map((name, index) => <div key={name} className="mt-3 flex justify-between rounded-lg bg-cloud p-3 font-bold"><span>#{index + 1} {name}</span><span>{560 - index * 90} XP</span></div>)}</section>
      </div>
    </Page>
  );
}

function Profile({ languages, setProfile }: { languages: LanguageSummary[]; setProfile: ReturnType<typeof useProfileStore.getState>["setProfile"] }) {
  const { profile } = useProfileStore();
  return (
    <Page>
      <section className="rounded-lg bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-ink text-2xl font-black text-butter">{profile.avatar}</div>
          <div><h1 className="text-4xl font-black">{profile.pseudo}</h1><p className="font-bold text-ink/60">Niveau {profile.level} - {profile.goal}</p></div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="font-bold">Pseudo<input className="mt-2 block w-full rounded-lg border border-ink/10 bg-cloud px-4 py-3" value={profile.pseudo} onChange={(event) => setProfile({ pseudo: event.target.value, avatar: event.target.value.slice(0, 2).toUpperCase() })} /></label>
          <label className="font-bold">Langue suivie<select className="mt-2 block w-full rounded-lg border border-ink/10 bg-cloud px-4 py-3" value={profile.selectedLanguage} onChange={(event) => setProfile({ selectedLanguage: event.target.value })}>{languages.filter((language) => language.status === "available").map((language) => <option key={language.id} value={language.id}>{language.name}</option>)}</select></label>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">{profile.badges.map((badge) => <span key={badge} className="inline-flex items-center gap-2 rounded-full bg-butter px-4 py-2 font-bold"><Sparkles size={16} /> {badge}</span>)}</div>
      </section>
    </Page>
  );
}
