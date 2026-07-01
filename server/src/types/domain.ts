export interface Exercise {
  id: string;
  name: string;
  category: string;
  bodyPart: string;
  equipment: string;
  target: string;
  muscleGroup: string | null;
  secondaryMuscles: string[];
  instructions: Record<string, string>;
  steps: Record<string, string[]>;
  mediaId: string | null;
  createdAt: string | null;
}

export interface ExerciseSummary {
  id: string;
  name: string;
  category: string;
  bodyPart: string;
  equipment: string;
  target: string;
}

export type WorkoutStatus = "pending" | "completed" | "skipped";

export interface PlanExerciseItem {
  id: number;
  exerciseId: string;
  exerciseName: string;
  category: string;
  equipment: string;
  orderIndex: number;
  targetSets: number;
  targetReps: string;
}

export interface PlanWorkoutDay {
  id: number;
  dayIndex: number;
  label: string;
  bodyParts: string[];
  items: PlanExerciseItem[];
}

export interface WorkoutPlan {
  id: number;
  name: string;
  goals: string[];
  equipment: string[];
  daysPerWeek: number;
  emphasis: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  days: PlanWorkoutDay[];
}

export interface ScheduledWorkout {
  id: number;
  planId: number;
  planWorkoutDayId: number;
  scheduledDate: string;
  status: WorkoutStatus;
  completedAt: string | null;
  label: string;
  bodyParts: string[];
  items: PlanExerciseItem[];
}

export interface GeneratePlanRequest {
  goals: string[];
  equipment: string[];
  daysPerWeek: number;
  emphasis?: string[];
  name?: string;
  seed?: number;
}

export interface GeneratedDay {
  dayIndex: number;
  label: string;
  bodyParts: string[];
  items: Array<{
    exerciseId: string;
    targetSets: number;
    targetReps: string;
  }>;
}

export interface GeneratedPlan {
  days: GeneratedDay[];
}
