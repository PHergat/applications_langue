import { Check, Headphones, RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Exercise } from "../../types/content";

interface Props {
  exercise: Exercise;
  onAnswered: (correct: boolean) => void;
}

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[.!?]/g, "");
}

export function ExerciseRenderer({ exercise, onAnswered }: Props) {
  const [selection, setSelection] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [matched, setMatched] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const shuffledWords = useMemo(() => [...(exercise.words ?? [])].sort(() => Math.random() - 0.5), [exercise.id]);

  const answerText = Array.isArray(exercise.answer) ? exercise.answer.join(" ") : exercise.answer;

  function speak() {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(answerText);
      utterance.lang = "lb-LU";
      window.speechSynthesis.speak(utterance);
    }
  }

  function submit() {
    let correct = false;
    if (exercise.type === "word_order") correct = normalize(selection.join(" ")) === normalize(answerText);
    else if (exercise.type === "matching") correct = exercise.pairs?.every((pair) => matched[pair.left] === pair.right) ?? false;
    else correct = normalize(input || selection[0] || "") === normalize(answerText);
    setFeedback(correct ? "correct" : "wrong");
    setTimeout(() => onAnswered(correct), 900);
  }

  const choiceTypes = ["multiple_choice", "fill_blank", "dialogue", "culture_quiz"];

  return (
    <section className="mx-auto w-full max-w-3xl rounded-lg bg-white p-5 shadow-soft sm:p-8">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-moss">{exercise.type.replace("_", " ")}</p>
          <h2 className="mt-1 text-2xl font-black">{exercise.prompt}</h2>
        </div>
        {(exercise.type === "listening" || exercise.type === "dictation") && (
          <button className="rounded-full bg-butter p-3" title="Écouter" onClick={speak}>
            <Headphones />
          </button>
        )}
      </div>

      {exercise.type === "word_order" && (
        <div className="space-y-4">
          <div className="min-h-16 rounded-lg border-2 border-dashed border-ink/20 p-3">
            {selection.map((word, index) => (
              <button key={`${word}-${index}`} onClick={() => setSelection(selection.filter((_, i) => i !== index))} className="m-1 rounded-md bg-ink px-3 py-2 font-bold text-white">
                {word}
              </button>
            ))}
          </div>
          <div>
            {shuffledWords.map((word) => (
              <button key={word} onClick={() => setSelection([...selection, word])} disabled={selection.includes(word)} className="m-1 rounded-md bg-cloud px-3 py-2 font-bold disabled:opacity-30">
                {word}
              </button>
            ))}
          </div>
        </div>
      )}

      {choiceTypes.includes(exercise.type) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {exercise.options?.map((option) => (
            <button key={option} onClick={() => setSelection([option])} className={`rounded-lg border p-4 text-left font-bold ${selection[0] === option ? "border-ink bg-butter" : "border-ink/10 bg-cloud"}`}>
              {option}
            </button>
          ))}
        </div>
      )}

      {(exercise.type === "dictation" || exercise.type === "listening" || exercise.type === "find_error") && (
        <input className="w-full rounded-lg border border-ink/15 bg-cloud px-4 py-3 font-semibold outline-none focus:border-moss" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Votre réponse" />
      )}

      {exercise.type === "matching" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {exercise.pairs?.map((pair) => (
            <label key={pair.left} className="rounded-lg bg-cloud p-3 font-semibold">
              <span className="mb-2 block">{pair.left}</span>
              <select className="w-full rounded-md border border-ink/10 px-3 py-2" value={matched[pair.left] ?? ""} onChange={(event) => setMatched({ ...matched, [pair.left]: event.target.value })}>
                <option value="">Choisir</option>
                {exercise.pairs?.map((option) => <option key={option.right}>{option.right}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white" onClick={submit}>
          <Check size={18} /> Valider
        </button>
        <button className="inline-flex items-center gap-2 rounded-full bg-cloud px-4 py-3 font-bold" onClick={() => { setSelection([]); setInput(""); setMatched({}); setFeedback(null); }}>
          <RotateCcw size={17} /> Refaire
        </button>
      </div>

      {feedback && (
        <div className={`mt-5 rounded-lg p-4 font-semibold ${feedback === "correct" ? "bg-meadow/20 text-green-900" : "bg-clay/15 text-red-900"}`}>
          <p className="flex items-center gap-2 font-black">{feedback === "correct" ? <Check size={18} /> : <X size={18} />} {feedback === "correct" ? "Bien joué" : "À revoir"}</p>
          <p className="mt-1">{exercise.explanation}</p>
        </div>
      )}
    </section>
  );
}
