import { apiClient } from "./client";
import type { ScheduledWorkout, WorkoutStatus } from "./types";

export function fetchScheduleRange(from: string, to: string): Promise<ScheduledWorkout[]> {
  return apiClient.get(`/schedule?from=${from}&to=${to}`);
}

export function fetchScheduledWorkout(id: number): Promise<ScheduledWorkout> {
  return apiClient.get(`/schedule/${id}`);
}

export function updateScheduledWorkoutStatus(id: number, status: WorkoutStatus): Promise<ScheduledWorkout> {
  return apiClient.patch(`/schedule/${id}`, { status });
}

export function regenerateSchedule(planId?: number): Promise<void> {
  return apiClient.post(`/schedule/regenerate`, { planId });
}
