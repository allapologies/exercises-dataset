import db from "../db/connection";
import { GeneratedPlan, GeneratePlanRequest, PlanExerciseItem, PlanWorkoutDay, WorkoutPlan } from "../types/domain";
import { getExercisesByIds } from "./exerciseService";

interface PlanRow {
  id: number;
  name: string;
  goals: string;
  equipment: string;
  days_per_week: number;
  emphasis: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

interface DayRow {
  id: number;
  plan_id: number;
  day_index: number;
  label: string;
  body_parts: string;
}

interface ItemRow {
  id: number;
  plan_workout_day_id: number;
  exercise_id: string;
  order_index: number;
  target_sets: number;
  target_reps: string;
}

function expandPlan(planRow: PlanRow): WorkoutPlan {
  const dayRows = db
    .prepare("SELECT * FROM plan_workout_days WHERE plan_id = ? ORDER BY day_index ASC")
    .all(planRow.id) as DayRow[];

  const dayIds = dayRows.map((d) => d.id);
  const itemRows: ItemRow[] =
    dayIds.length === 0
      ? []
      : (db
          .prepare(
            `SELECT * FROM plan_exercise_items WHERE plan_workout_day_id IN (${dayIds.map(() => "?").join(",")}) ORDER BY order_index ASC`
          )
          .all(...dayIds) as ItemRow[]);

  const exerciseMap = getExercisesByIds([...new Set(itemRows.map((i) => i.exercise_id))]);

  const days: PlanWorkoutDay[] = dayRows.map((d) => {
    const items: PlanExerciseItem[] = itemRows
      .filter((i) => i.plan_workout_day_id === d.id)
      .map((i) => {
        const ex = exerciseMap.get(i.exercise_id);
        return {
          id: i.id,
          exerciseId: i.exercise_id,
          exerciseName: ex?.name ?? i.exercise_id,
          category: ex?.category ?? "",
          equipment: ex?.equipment ?? "",
          orderIndex: i.order_index,
          targetSets: i.target_sets,
          targetReps: i.target_reps,
        };
      });
    return {
      id: d.id,
      dayIndex: d.day_index,
      label: d.label,
      bodyParts: JSON.parse(d.body_parts),
      items,
    };
  });

  return {
    id: planRow.id,
    name: planRow.name,
    goals: JSON.parse(planRow.goals),
    equipment: JSON.parse(planRow.equipment),
    daysPerWeek: planRow.days_per_week,
    emphasis: planRow.emphasis ? JSON.parse(planRow.emphasis) : [],
    isActive: planRow.is_active === 1,
    createdAt: planRow.created_at,
    updatedAt: planRow.updated_at,
    days,
  };
}

export function createPlan(request: GeneratePlanRequest, generated: GeneratedPlan): WorkoutPlan {
  const insertPlan = db.prepare(`
    INSERT INTO workout_plans (name, goals, equipment, days_per_week, emphasis, is_active)
    VALUES (@name, @goals, @equipment, @days_per_week, @emphasis, 1)
  `);
  const insertDay = db.prepare(`
    INSERT INTO plan_workout_days (plan_id, day_index, label, body_parts)
    VALUES (@plan_id, @day_index, @label, @body_parts)
  `);
  const insertItem = db.prepare(`
    INSERT INTO plan_exercise_items (plan_workout_day_id, exercise_id, order_index, target_sets, target_reps)
    VALUES (@plan_workout_day_id, @exercise_id, @order_index, @target_sets, @target_reps)
  `);
  const deactivateOthers = db.prepare("UPDATE workout_plans SET is_active = 0 WHERE is_active = 1");

  const planId = db.transaction(() => {
    deactivateOthers.run();
    const name = request.name?.trim() || `${request.daysPerWeek}-day plan`;
    const result = insertPlan.run({
      name,
      goals: JSON.stringify(request.goals),
      equipment: JSON.stringify(request.equipment),
      days_per_week: request.daysPerWeek,
      emphasis: JSON.stringify(request.emphasis ?? []),
    });
    const newPlanId = Number(result.lastInsertRowid);

    for (const day of generated.days) {
      const dayResult = insertDay.run({
        plan_id: newPlanId,
        day_index: day.dayIndex,
        label: day.label,
        body_parts: JSON.stringify(day.bodyParts),
      });
      const dayId = Number(dayResult.lastInsertRowid);
      day.items.forEach((item, idx) => {
        insertItem.run({
          plan_workout_day_id: dayId,
          exercise_id: item.exerciseId,
          order_index: idx,
          target_sets: item.targetSets,
          target_reps: item.targetReps,
        });
      });
    }

    return newPlanId;
  })();

  return getPlanById(planId)!;
}

export function listPlans(): WorkoutPlan[] {
  const rows = db.prepare("SELECT * FROM workout_plans ORDER BY created_at DESC").all() as PlanRow[];
  return rows.map(expandPlan);
}

export function getPlanById(id: number): WorkoutPlan | null {
  const row = db.prepare("SELECT * FROM workout_plans WHERE id = ?").get(id) as PlanRow | undefined;
  return row ? expandPlan(row) : null;
}

export function getActivePlan(): WorkoutPlan | null {
  const row = db.prepare("SELECT * FROM workout_plans WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1").get() as
    | PlanRow
    | undefined;
  return row ? expandPlan(row) : null;
}

export function deletePlan(id: number): boolean {
  const result = db.prepare("DELETE FROM workout_plans WHERE id = ?").run(id);
  return result.changes > 0;
}

export interface PlanPatch {
  name?: string;
  swapItem?: { itemId: number; newExerciseId: string };
}

export function patchPlan(id: number, patch: PlanPatch): WorkoutPlan | null {
  const plan = getPlanById(id);
  if (!plan) return null;

  db.transaction(() => {
    if (patch.name) {
      db.prepare("UPDATE workout_plans SET name = ?, updated_at = datetime('now') WHERE id = ?").run(patch.name, id);
    }
    if (patch.swapItem) {
      db.prepare("UPDATE plan_exercise_items SET exercise_id = ? WHERE id = ?").run(
        patch.swapItem.newExerciseId,
        patch.swapItem.itemId
      );
      db.prepare("UPDATE workout_plans SET updated_at = datetime('now') WHERE id = ?").run(id);
    }
  })();

  return getPlanById(id);
}
