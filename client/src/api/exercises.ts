import { apiClient } from "./client";
import type { Exercise, ExerciseSummary } from "./types";

export interface ExerciseListResult {
  items: ExerciseSummary[];
  total: number;
}

export function fetchCategories(): Promise<string[]> {
  return apiClient.get("/exercises/meta/categories");
}

export function fetchEquipmentOptions(): Promise<string[]> {
  return apiClient.get("/exercises/meta/equipment");
}

export function fetchExercise(id: string): Promise<Exercise> {
  return apiClient.get(`/exercises/${id}`);
}
