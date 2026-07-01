import { Router } from "express";
import { getActivePlan, getPlanById } from "../services/planService";
import {
  getScheduleRange,
  getScheduledWorkoutById,
  regenerateFuture,
  updateScheduledStatus,
} from "../services/scheduleService";
import { WorkoutStatus } from "../types/domain";

const router = Router();

const VALID_STATUSES: WorkoutStatus[] = ["pending", "completed", "skipped"];

router.get("/", (req, res) => {
  const { from, to } = req.query;
  if (typeof from !== "string" || typeof to !== "string") {
    res.status(400).json({ error: "from and to query params (YYYY-MM-DD) are required" });
    return;
  }
  res.json(getScheduleRange(from, to));
});

router.post("/regenerate", (req, res) => {
  const { planId, weeks } = req.body ?? {};
  let targetPlanId = typeof planId === "number" ? planId : undefined;

  if (!targetPlanId) {
    const active = getActivePlan();
    if (!active) {
      res.status(404).json({ error: "No active plan and no planId provided" });
      return;
    }
    targetPlanId = active.id;
  } else if (!getPlanById(targetPlanId)) {
    res.status(404).json({ error: "Plan not found" });
    return;
  }

  regenerateFuture(targetPlanId, typeof weeks === "number" ? weeks : undefined);
  res.status(204).send();
});

router.get("/:id", (req, res) => {
  const workout = getScheduledWorkoutById(Number(req.params.id));
  if (!workout) {
    res.status(404).json({ error: "Scheduled workout not found" });
    return;
  }
  res.json(workout);
});

router.patch("/:id", (req, res) => {
  const { status } = req.body ?? {};
  if (typeof status !== "string" || !VALID_STATUSES.includes(status as WorkoutStatus)) {
    res.status(400).json({ error: `status must be one of ${VALID_STATUSES.join(", ")}` });
    return;
  }
  const id = Number(req.params.id);
  if (!getScheduledWorkoutById(id)) {
    res.status(404).json({ error: "Scheduled workout not found" });
    return;
  }
  const updated = updateScheduledStatus(id, status as WorkoutStatus);
  res.json(updated);
});

export default router;
