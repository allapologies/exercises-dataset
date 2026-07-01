import { Link } from "react-router-dom";
import { useActivePlan } from "../hooks/usePlans";
import { useRegenerateSchedule } from "../hooks/useSchedule";
import "./PlanSettingsPage.css";

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function PlanSettingsPage() {
  const { data: plan, isLoading } = useActivePlan();
  const regenerate = useRegenerateSchedule();

  if (isLoading) {
    return <div className="spinner-state">Loading plan...</div>;
  }

  if (!plan) {
    return (
      <div className="empty-state card">
        <h2>No active plan</h2>
        <p>Create a plan to see its details here.</p>
        <Link to="/plan/new" className="btn btn-primary" style={{ marginTop: 16 }}>
          Create a Plan
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header plan-header">
        <div>
          <h1>{plan.name}</h1>
          <p>
            {plan.daysPerWeek} days/week · Goals: {plan.goals.map(titleCase).join(", ")}
          </p>
        </div>
        <div className="plan-header-actions">
          <button className="btn btn-secondary" disabled={regenerate.isPending} onClick={() => regenerate.mutate(plan.id)}>
            {regenerate.isPending ? "Regenerating..." : "Regenerate Future Weeks"}
          </button>
          <Link to="/plan/new" className="btn btn-primary">
            New Plan
          </Link>
        </div>
      </div>

      <div className="plan-days">
        {plan.days.map((day) => (
          <div key={day.id} className="card plan-day-card">
            <div className="plan-day-header">
              <h3>{day.label}</h3>
              <div className="plan-day-bodyparts">
                {day.bodyParts.map((bp) => (
                  <span key={bp} className="badge badge-accent">
                    {titleCase(bp)}
                  </span>
                ))}
              </div>
            </div>
            <ul className="plan-day-items">
              {day.items.map((item) => (
                <li key={item.id}>
                  <span>{titleCase(item.exerciseName)}</span>
                  <span className="plan-day-item-sets">
                    {item.targetSets} × {item.targetReps}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
