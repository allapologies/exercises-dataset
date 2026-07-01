import { useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchEquipmentOptions, fetchExercise } from "../api/exercises";

export function useCategories() {
  return useQuery({ queryKey: ["exercises", "categories"], queryFn: fetchCategories });
}

export function useEquipmentOptions() {
  return useQuery({ queryKey: ["exercises", "equipment"], queryFn: fetchEquipmentOptions });
}

export function useExercise(id: string | undefined) {
  return useQuery({
    queryKey: ["exercises", id],
    queryFn: () => fetchExercise(id!),
    enabled: id !== undefined,
  });
}
