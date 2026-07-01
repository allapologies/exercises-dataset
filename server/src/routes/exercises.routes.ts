import { Router } from "express";
import { getExerciseById, listCategories, listEquipment, listExercises } from "../services/exerciseService";

const router = Router();

router.get("/meta/categories", (_req, res) => {
  res.json(listCategories());
});

router.get("/meta/equipment", (_req, res) => {
  res.json(listEquipment());
});

router.get("/:id", (req, res) => {
  const exercise = getExerciseById(req.params.id);
  if (!exercise) {
    res.status(404).json({ error: "Exercise not found" });
    return;
  }
  res.json(exercise);
});

router.get("/", (req, res) => {
  const { category, equipment, target, q, page, pageSize } = req.query;
  const result = listExercises({
    category: typeof category === "string" ? category : undefined,
    equipment: typeof equipment === "string" ? equipment : undefined,
    target: typeof target === "string" ? target : undefined,
    q: typeof q === "string" ? q : undefined,
    page: page ? Number(page) : undefined,
    pageSize: pageSize ? Number(pageSize) : undefined,
  });
  res.json(result);
});

export default router;
