import { apiClient } from "./client";
import type { GeneratePlanRequest, WorkoutPlan } from "./types";

export function generatePlan(request: GeneratePlanRequest): Promise<WorkoutPlan> {
  return apiClient.post("/plans/generate", request);
}

export function fetchActivePlan(): Promise<WorkoutPlan> {
  return apiClient.get("/plans/active");
}

export function fetchPlans(): Promise<WorkoutPlan[]> {
  return apiClient.get("/plans");
}

export function fetchPlan(id: number): Promise<WorkoutPlan> {
  return apiClient.get(`/plans/${id}`);
}
