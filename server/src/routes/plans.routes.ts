import { Router } from "express";
import { generatePlan } from "../services/planGenerator";
import { createPlan, deletePlan, getActivePlan, getPlanById, listPlans, patchPlan } from "../services/planService";
import { scheduleUpcoming } from "../services/scheduleService";
import { GeneratePlanRequest } from "../types/domain";

const router = Router();

router.post("/generate", (req, res) => {
  const body = req.body as Partial<GeneratePlanRequest>;

  if (!Array.isArray(body.goals) || body.goals.length === 0) {
    res.status(400).json({ error: "goals must be a non-empty array" });
    return;
  }
  if (!Array.isArray(body.equipment)) {
    res.status(400).json({ error: "equipment must be an array" });
    return;
  }
  if (!Number.isInteger(body.daysPerWeek) || body.daysPerWeek! < 1 || body.daysPerWeek! > 7) {
    res.status(400).json({ error: "daysPerWeek must be an integer between 1 and 7" });
    return;
  }

  const request: GeneratePlanRequest = {
    goals: body.goals,
    equipment: body.equipment,
    daysPerWeek: body.daysPerWeek!,
    emphasis: Array.isArray(body.emphasis) ? body.emphasis : [],
    name: typeof body.name === "string" ? body.name : undefined,
  };

  const generated = generatePlan(request);
  const plan = createPlan(request, generated);
  scheduleUpcoming(plan.id);

  res.status(201).json(getPlanById(plan.id));
});

router.get("/active", (_req, res) => {
  const plan = getActivePlan();
  if (!plan) {
    res.status(404).json({ error: "No active plan" });
    return;
  }
  res.json(plan);
});

router.get("/", (_req, res) => {
  res.json(listPlans());
});

router.get("/:id", (req, res) => {
  const plan = getPlanById(Number(req.params.id));
  if (!plan) {
    res.status(404).json({ error: "Plan not found" });
    return;
  }
  res.json(plan);
});

router.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = getPlanById(id);
  if (!existing) {
    res.status(404).json({ error: "Plan not found" });
    return;
  }
  const plan = patchPlan(id, req.body ?? {});
  res.json(plan);
});

router.delete("/:id", (req, res) => {
  const ok = deletePlan(Number(req.params.id));
  if (!ok) {
    res.status(404).json({ error: "Plan not found" });
    return;
  }
  res.status(204).send();
});

export default router;
