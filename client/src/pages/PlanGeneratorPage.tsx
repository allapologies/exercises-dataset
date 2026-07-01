import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BodyPartSelector } from "../components/plan/BodyPartSelector";
import { EquipmentSelector } from "../components/plan/EquipmentSelector";
import { GoalSelector } from "../components/plan/GoalSelector";
import { useCategories, useEquipmentOptions } from "../hooks/useExercises";
import { useGeneratePlan } from "../hooks/usePlans";
import "./PlanGeneratorPage.css";

const DAYS_OPTIONS = [1, 2, 3, 4, 5, 6];

export function PlanGeneratorPage() {
  const navigate = useNavigate();
  const { data: equipmentOptions = [] } = useEquipmentOptions();
  const { data: categoryOptions = [] } = useCategories();
  const generatePlan = useGeneratePlan();

  const [goals, setGoals] = useState<string[]>(["general_health"]);
  const [equipment, setEquipment] = useState<string[]>([]);
  const [emphasis, setEmphasis] = useState<string[]>([]);
  const [daysPerWeek, setDaysPerWeek] = useState(3);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (goals.length === 0) return;
    const plan = await generatePlan.mutateAsync({ goals, equipment, daysPerWeek, emphasis });
    navigate("/calendar", { state: { planId: plan.id } });
  }

  return (
    <div>
      <div className="page-header">
        <h1>Build a Workout Plan</h1>
        <p>Pick your goals, equipment, and weekly schedule — we'll generate a workout split from the exercise library.</p>
      </div>

      <form className="card plan-form" onSubmit={handleSubmit}>
        <GoalSelector selected={goals} onChange={setGoals} />

        <div className="selector">
          <span className="selector-label">Days per Week</span>
          <div className="chip-group">
            {DAYS_OPTIONS.map((n) => (
              <button
                key={n}
                type="button"
                className={`chip ${daysPerWeek === n ? "selected" : ""}`}
                onClick={() => setDaysPerWeek(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <EquipmentSelector options={equipmentOptions} selected={equipment} onChange={setEquipment} />

        <BodyPartSelector options={categoryOptions} selected={emphasis} onChange={setEmphasis} />

        {generatePlan.isError && (
          <p className="error-banner">{(generatePlan.error as Error).message}</p>
        )}

        <button type="submit" className="btn btn-primary" disabled={goals.length === 0 || generatePlan.isPending}>
          {generatePlan.isPending ? "Generating..." : "Generate Plan"}
        </button>
      </form>
    </div>
  );
}
