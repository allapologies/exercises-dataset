import db from "../db/connection";
import { PlanExerciseItem, ScheduledWorkout, WorkoutStatus } from "../types/domain";
import { addDays, startOfToday, toIsoDate, weekdayPatternFor } from "../utils/dateUtils";
import { getExercisesByIds } from "./exerciseService";
import { getPlanById } from "./planService";

const DEFAULT_WEEKS_AHEAD = 8;

interface ScheduledRow {
  id: number;
  plan_workout_day_id: number;
  plan_id: number;
  scheduled_date: string;
  status: WorkoutStatus;
  completed_at: string | null;
}

interface DayRow {
  id: number;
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

function expandRows(rows: ScheduledRow[]): ScheduledWorkout[] {
  if (rows.length === 0) return [];

  const dayIds = [...new Set(rows.map((r) => r.plan_workout_day_id))];
  const dayRows = db
    .prepare(`SELECT id, day_index, label, body_parts FROM plan_workout_days WHERE id IN (${dayIds.map(() => "?").join(",")})`)
    .all(...dayIds) as DayRow[];
  const dayById = new Map(dayRows.map((d) => [d.id, d]));

  const itemRows = db
    .prepare(`SELECT * FROM plan_exercise_items WHERE plan_workout_day_id IN (${dayIds.map(() => "?").join(",")}) ORDER BY order_index ASC`)
    .all(...dayIds) as ItemRow[];

  const exerciseMap = getExercisesByIds([...new Set(itemRows.map((i) => i.exercise_id))]);

  return rows.map((r) => {
    const day = dayById.get(r.plan_workout_day_id);
    const items: PlanExerciseItem[] = itemRows
      .filter((i) => i.plan_workout_day_id === r.plan_workout_day_id)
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
      id: r.id,
      planId: r.plan_id,
      planWorkoutDayId: r.plan_workout_day_id,
      scheduledDate: r.scheduled_date,
      status: r.status,
      completedAt: r.completed_at,
      label: day?.label ?? "Workout",
      bodyParts: day ? JSON.parse(day.body_parts) : [],
      items,
    };
  });
}

/**
 * Materializes a plan's day templates onto real calendar dates for a rolling
 * window, starting from `from` (inclusive). Uses the fixed weekday pattern
 * for the plan's daysPerWeek, cycling through day_index 0..N-1 in order.
 */
export function scheduleUpcoming(planId: number, from: Date = startOfToday(), weeks = DEFAULT_WEEKS_AHEAD): void {
  const plan = getPlanById(planId);
  if (!plan || plan.days.length === 0) return;

  const weekdayPattern = weekdayPatternFor(plan.daysPerWeek);
  const insert = db.prepare(`
    INSERT INTO scheduled_workouts (plan_workout_day_id, plan_id, scheduled_date, status)
    VALUES (@plan_workout_day_id, @plan_id, @scheduled_date, 'pending')
    ON CONFLICT(plan_id, scheduled_date) DO NOTHING
  `);

  const sortedDays = [...plan.days].sort((a, b) => a.dayIndex - b.dayIndex);

  db.transaction(() => {
    let dayCursor = 0;
    let date = new Date(from);
    const endDate = addDays(from, weeks * 7);

    while (date < endDate) {
      const weekday = date.getDay();
      if (weekdayPattern.includes(weekday)) {
        const planDay = sortedDays[dayCursor % sortedDays.length];
        insert.run({
          plan_workout_day_id: planDay.id,
          plan_id: planId,
          scheduled_date: toIsoDate(date),
        });
        dayCursor += 1;
      }
      date = addDays(date, 1);
    }
  })();
}

export function getScheduleRange(from: string, to: string): ScheduledWorkout[] {
  const rows = db
    .prepare("SELECT * FROM scheduled_workouts WHERE scheduled_date >= ? AND scheduled_date <= ? ORDER BY scheduled_date ASC")
    .all(from, to) as ScheduledRow[];
  return expandRows(rows);
}

export function getScheduledWorkoutById(id: number): ScheduledWorkout | null {
  const row = db.prepare("SELECT * FROM scheduled_workouts WHERE id = ?").get(id) as ScheduledRow | undefined;
  if (!row) return null;
  return expandRows([row])[0] ?? null;
}

export function updateScheduledStatus(id: number, status: WorkoutStatus): ScheduledWorkout | null {
  const completedAt = status === "pending" ? null : new Date().toISOString();
  db.prepare("UPDATE scheduled_workouts SET status = ?, completed_at = ? WHERE id = ?").run(status, completedAt, id);
  return getScheduledWorkoutById(id);
}

/**
 * Rebuilds future `pending` scheduled workouts for a plan, leaving past dates
 * and any already completed/skipped rows untouched.
 */
export function regenerateFuture(planId: number, weeks = DEFAULT_WEEKS_AHEAD): void {
  const today = toIsoDate(startOfToday());
  db.prepare("DELETE FROM scheduled_workouts WHERE plan_id = ? AND status = 'pending' AND scheduled_date >= ?").run(
    planId,
    today
  );
  scheduleUpcoming(planId, startOfToday(), weeks);
}
