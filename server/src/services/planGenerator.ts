import { GeneratedDay, GeneratedPlan, GeneratePlanRequest } from "../types/domain";
import { findCandidates, findBodyweightFallback, RawExerciseRow } from "./exerciseService";

/** Seeded PRNG (mulberry32) so plan generation is reproducible given a seed. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const ALL_BODY_PARTS = [
  "chest",
  "back",
  "shoulders",
  "upper arms",
  "lower arms",
  "upper legs",
  "lower legs",
  "waist",
  "cardio",
  "neck",
] as const;

/** Static goal -> body-part split lookup, keyed by daysPerWeek. */
function buildSplit(daysPerWeek: number, goals: string[]): string[][] {
  const includesCardioGoal = goals.includes("weight_loss") || goals.includes("cardio");

  let split: string[][];
  if (daysPerWeek <= 2) {
    split = [
      ["chest", "back", "upper legs"],
      ["shoulders", "upper arms", "waist"],
    ].slice(0, daysPerWeek);
  } else if (daysPerWeek === 3) {
    split = [
      ["chest", "back", "upper legs"],
      ["shoulders", "upper arms", "waist"],
      ["upper legs", "back", "chest"],
    ];
  } else if (daysPerWeek === 4) {
    split = [
      ["chest", "upper arms", "shoulders"],
      ["upper legs", "lower legs"],
      ["back", "upper arms", "shoulders"],
      ["upper legs", "waist"],
    ];
  } else {
    // 5-6 days/week -> push/pull/legs, repeating with variation.
    const pushPullLegs = [
      ["chest", "shoulders", "upper arms"],
      ["back", "upper arms"],
      ["upper legs", "lower legs"],
      ["chest", "shoulders", "waist"],
      ["back", "upper arms", "lower arms"],
      ["upper legs", "waist"],
    ];
    split = pushPullLegs.slice(0, daysPerWeek);
  }

  if (includesCardioGoal) {
    split = split.map((day) => [...day, "cardio"]);
  }

  return split;
}

const DAY_LABELS: Record<string, string> = {
  chest: "Push",
  back: "Pull",
  shoulders: "Shoulders",
  "upper arms": "Arms",
  "lower arms": "Forearms",
  "upper legs": "Legs",
  "lower legs": "Calves",
  waist: "Core",
  cardio: "Cardio",
  neck: "Neck",
};

function labelForDay(bodyParts: string[], dayIndex: number): string {
  const primary = bodyParts[0];
  const name = DAY_LABELS[primary] ?? "Full Body";
  return `Day ${dayIndex + 1}: ${name}`;
}

interface SetsReps {
  sets: number;
  reps: string;
}

function setsRepsFor(goals: string[], category: string): SetsReps {
  if (category === "cardio") {
    return { sets: 1, reps: "10-15 min" };
  }
  if (goals.includes("strength")) {
    return { sets: 4, reps: "4-6" };
  }
  if (goals.includes("muscle_building")) {
    return { sets: 4, reps: "8-12" };
  }
  return { sets: 3, reps: "12-15" };
}

function applyEmphasis(split: string[][], emphasis: string[]): string[][] {
  if (emphasis.length === 0) return split;
  return split.map((day, idx) => {
    // Boost emphasized body parts into at least half the week's days.
    if (idx % 2 === 0) {
      const merged = [...new Set([...day, ...emphasis])];
      return merged.slice(0, 4);
    }
    return day;
  });
}

/**
 * Deterministic heuristic plan generator. Pure function (besides DB reads for
 * candidates) so it is independently testable without HTTP.
 */
export function generatePlan(request: GeneratePlanRequest): GeneratedPlan {
  const { goals, equipment, daysPerWeek, emphasis = [] } = request;
  const rand = mulberry32(request.seed ?? Date.now());

  let split = buildSplit(daysPerWeek, goals);
  split = applyEmphasis(split, emphasis.filter((bp) => (ALL_BODY_PARTS as readonly string[]).includes(bp)));

  const usedExerciseIds = new Set<string>();
  const days: GeneratedDay[] = [];

  split.forEach((bodyParts, dayIndex) => {
    const exercisesPerBodyPart = Math.min(Math.max(Math.floor(6 / bodyParts.length), 1), 4);
    const items: GeneratedDay["items"] = [];

    for (const bodyPart of bodyParts) {
      let candidates: RawExerciseRow[] = findCandidates(bodyPart, equipment);
      let unused = candidates.filter((c) => !usedExerciseIds.has(c.id));

      // Fallback: if not enough unused candidates, relax to any bodyweight
      // exercise (still respects "no equipment needed"), then finally allow
      // reuse of already-used exercises rather than failing generation.
      if (unused.length < exercisesPerBodyPart) {
        const fallback = findBodyweightFallback(usedExerciseIds);
        unused = [...unused, ...fallback.filter((f) => !unused.some((u) => u.id === f.id))];
      }
      if (unused.length === 0 && candidates.length > 0) {
        unused = candidates; // allow reuse for sparse categories (e.g. "neck")
      }

      const picked = shuffle(unused, rand).slice(0, exercisesPerBodyPart);
      const setsReps = setsRepsFor(goals, bodyPart);

      for (const exercise of picked) {
        usedExerciseIds.add(exercise.id);
        items.push({
          exerciseId: exercise.id,
          targetSets: setsReps.sets,
          targetReps: setsReps.reps,
        });
      }
    }

    days.push({
      dayIndex,
      label: labelForDay(bodyParts, dayIndex),
      bodyParts,
      items,
    });
  });

  return { days };
}
