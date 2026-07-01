import fs from "node:fs";
import path from "node:path";
import db from "../db/connection";
import { migrate } from "../db/migrate";

interface RawExercise {
  id: string;
  name: string;
  category: string;
  body_part: string;
  equipment: string;
  target: string;
  muscle_group: string | null;
  secondary_muscles: string[] | null;
  instructions: Record<string, string>;
  instruction_steps: Record<string, string[]>;
  media_id: string | null;
  created_at: string | null;
}

const DATA_PATH = path.resolve(__dirname, "../../../data/exercises.json");

const LANGS = ["en", "es", "it", "tr", "ru", "zh"] as const;

function seed(): void {
  migrate();

  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  const exercises: RawExercise[] = JSON.parse(raw);

  const upsert = db.prepare(`
    INSERT INTO exercises (
      id, name, category, body_part, equipment, target, muscle_group, secondary_muscles,
      instructions_en, instructions_es, instructions_it, instructions_tr, instructions_ru, instructions_zh,
      steps_en, steps_es, steps_it, steps_tr, steps_ru, steps_zh,
      media_id, created_at
    ) VALUES (
      @id, @name, @category, @body_part, @equipment, @target, @muscle_group, @secondary_muscles,
      @instructions_en, @instructions_es, @instructions_it, @instructions_tr, @instructions_ru, @instructions_zh,
      @steps_en, @steps_es, @steps_it, @steps_tr, @steps_ru, @steps_zh,
      @media_id, @created_at
    )
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      body_part = excluded.body_part,
      equipment = excluded.equipment,
      target = excluded.target,
      muscle_group = excluded.muscle_group,
      secondary_muscles = excluded.secondary_muscles,
      instructions_en = excluded.instructions_en,
      instructions_es = excluded.instructions_es,
      instructions_it = excluded.instructions_it,
      instructions_tr = excluded.instructions_tr,
      instructions_ru = excluded.instructions_ru,
      instructions_zh = excluded.instructions_zh,
      steps_en = excluded.steps_en,
      steps_es = excluded.steps_es,
      steps_it = excluded.steps_it,
      steps_tr = excluded.steps_tr,
      steps_ru = excluded.steps_ru,
      steps_zh = excluded.steps_zh,
      media_id = excluded.media_id,
      created_at = excluded.created_at
  `);

  const insertMany = db.transaction((rows: RawExercise[]) => {
    for (const ex of rows) {
      const params: Record<string, string | null> = {
        id: ex.id,
        name: ex.name,
        category: ex.category,
        body_part: ex.body_part,
        equipment: ex.equipment,
        target: ex.target,
        muscle_group: ex.muscle_group ?? null,
        secondary_muscles: JSON.stringify(ex.secondary_muscles ?? []),
        media_id: ex.media_id ?? null,
        created_at: ex.created_at ?? null,
      };
      for (const lang of LANGS) {
        params[`instructions_${lang}`] = ex.instructions?.[lang] ?? null;
        params[`steps_${lang}`] = ex.instruction_steps?.[lang]
          ? JSON.stringify(ex.instruction_steps[lang])
          : null;
      }
      upsert.run(params);
    }
  });

  insertMany(exercises);

  const count = (db.prepare("SELECT COUNT(*) AS n FROM exercises").get() as { n: number }).n;
  console.log(`Seeded exercises table: ${exercises.length} records processed, ${count} rows now in DB.`);
}

if (require.main === module) {
  seed();
}

export { seed };
