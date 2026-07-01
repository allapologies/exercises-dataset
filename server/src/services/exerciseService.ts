import db from "../db/connection";
import { Exercise, ExerciseSummary } from "../types/domain";

interface ExerciseRow {
  id: string;
  name: string;
  category: string;
  body_part: string;
  equipment: string;
  target: string;
  muscle_group: string | null;
  secondary_muscles: string | null;
  instructions_en: string | null;
  instructions_es: string | null;
  instructions_it: string | null;
  instructions_tr: string | null;
  instructions_ru: string | null;
  instructions_zh: string | null;
  steps_en: string | null;
  steps_es: string | null;
  steps_it: string | null;
  steps_tr: string | null;
  steps_ru: string | null;
  steps_zh: string | null;
  media_id: string | null;
  created_at: string | null;
}

const LANGS = ["en", "es", "it", "tr", "ru", "zh"] as const;

function rowToExercise(row: ExerciseRow): Exercise {
  const instructions: Record<string, string> = {};
  const steps: Record<string, string[]> = {};
  for (const lang of LANGS) {
    const instr = row[`instructions_${lang}` as keyof ExerciseRow] as string | null;
    const stepsRaw = row[`steps_${lang}` as keyof ExerciseRow] as string | null;
    if (instr) instructions[lang] = instr;
    if (stepsRaw) steps[lang] = JSON.parse(stepsRaw);
  }
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    bodyPart: row.body_part,
    equipment: row.equipment,
    target: row.target,
    muscleGroup: row.muscle_group,
    secondaryMuscles: row.secondary_muscles ? JSON.parse(row.secondary_muscles) : [],
    instructions,
    steps,
    mediaId: row.media_id,
    createdAt: row.created_at,
  };
}

export interface ExerciseFilter {
  category?: string;
  equipment?: string | string[];
  target?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}

export function listExercises(filter: ExerciseFilter): { items: ExerciseSummary[]; total: number } {
  const clauses: string[] = [];
  const params: Record<string, unknown> = {};

  if (filter.category) {
    clauses.push("category = @category");
    params.category = filter.category;
  }
  if (filter.target) {
    clauses.push("target = @target");
    params.target = filter.target;
  }
  if (filter.equipment) {
    const equipmentList = Array.isArray(filter.equipment) ? filter.equipment : [filter.equipment];
    if (equipmentList.length > 0) {
      const placeholders = equipmentList.map((_, i) => `@equipment${i}`);
      clauses.push(`equipment IN (${placeholders.join(", ")})`);
      equipmentList.forEach((eq, i) => {
        params[`equipment${i}`] = eq;
      });
    }
  }
  if (filter.q) {
    clauses.push("name LIKE @q");
    params.q = `%${filter.q}%`;
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const pageSize = Math.min(Math.max(filter.pageSize ?? 50, 1), 200);
  const page = Math.max(filter.page ?? 1, 1);
  const offset = (page - 1) * pageSize;

  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM exercises ${where}`).get(params) as { n: number }
  ).n;

  const rows = db
    .prepare(
      `SELECT id, name, category, body_part, equipment, target
       FROM exercises ${where}
       ORDER BY name ASC
       LIMIT ${pageSize} OFFSET ${offset}`
    )
    .all(params) as Array<Pick<ExerciseRow, "id" | "name" | "category" | "body_part" | "equipment" | "target">>;

  const items: ExerciseSummary[] = rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    bodyPart: r.body_part,
    equipment: r.equipment,
    target: r.target,
  }));

  return { items, total };
}

export function getExerciseById(id: string): Exercise | null {
  const row = db.prepare("SELECT * FROM exercises WHERE id = ?").get(id) as ExerciseRow | undefined;
  return row ? rowToExercise(row) : null;
}

export function getExercisesByIds(ids: string[]): Map<string, Exercise> {
  if (ids.length === 0) return new Map();
  const placeholders = ids.map(() => "?").join(", ");
  const rows = db
    .prepare(`SELECT * FROM exercises WHERE id IN (${placeholders})`)
    .all(...ids) as ExerciseRow[];
  return new Map(rows.map((r) => [r.id, rowToExercise(r)]));
}

export function listCategories(): string[] {
  const rows = db.prepare("SELECT DISTINCT category FROM exercises ORDER BY category ASC").all() as Array<{
    category: string;
  }>;
  return rows.map((r) => r.category);
}

export function listEquipment(): string[] {
  const rows = db.prepare("SELECT DISTINCT equipment FROM exercises ORDER BY equipment ASC").all() as Array<{
    equipment: string;
  }>;
  return rows.map((r) => r.equipment);
}

export interface RawExerciseRow {
  id: string;
  name: string;
  category: string;
  equipment: string;
}

export function findCandidates(category: string, equipment: string[]): RawExerciseRow[] {
  if (equipment.length === 0) {
    return db
      .prepare("SELECT id, name, category, equipment FROM exercises WHERE category = ?")
      .all(category) as RawExerciseRow[];
  }
  const placeholders = equipment.map(() => "?").join(", ");
  return db
    .prepare(`SELECT id, name, category, equipment FROM exercises WHERE category = ? AND equipment IN (${placeholders})`)
    .all(category, ...equipment) as RawExerciseRow[];
}

export function findBodyweightFallback(excludeIds: Set<string>): RawExerciseRow[] {
  const rows = db
    .prepare("SELECT id, name, category, equipment FROM exercises WHERE equipment = 'body weight'")
    .all() as RawExerciseRow[];
  return rows.filter((r) => !excludeIds.has(r.id));
}
