import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchScheduleRange, fetchScheduledWorkout, regenerateSchedule, updateScheduledWorkoutStatus } from "../api/schedule";
import type { WorkoutStatus } from "../api/types";

export function useScheduleRange(from: string, to: string) {
  return useQuery({
    queryKey: ["schedule", from, to],
    queryFn: () => fetchScheduleRange(from, to),
  });
}

export function useScheduledWorkout(id: number | undefined) {
  return useQuery({
    queryKey: ["schedule", "workout", id],
    queryFn: () => fetchScheduledWorkout(id!),
    enabled: id !== undefined,
  });
}

export function useUpdateScheduledStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: WorkoutStatus }) => updateScheduledWorkoutStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}

export function useRegenerateSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planId?: number) => regenerateSchedule(planId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}
