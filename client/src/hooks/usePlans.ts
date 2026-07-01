import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchActivePlan, generatePlan } from "../api/plans";
import type { GeneratePlanRequest } from "../api/types";

export function useActivePlan() {
  return useQuery({
    queryKey: ["plans", "active"],
    queryFn: fetchActivePlan,
    retry: false,
  });
}

export function useGeneratePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: GeneratePlanRequest) => generatePlan(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
    },
  });
}
