import "./Selector.css";

export const GOAL_OPTIONS = [
  { value: "general_health", label: "General Health" },
  { value: "strength", label: "Strength" },
  { value: "muscle_building", label: "Muscle Building" },
  { value: "weight_loss", label: "Weight Loss / Cardio" },
];

interface GoalSelectorProps {
  selected: string[];
  onChange: (goals: string[]) => void;
}

export function GoalSelector({ selected, onChange }: GoalSelectorProps) {
  function toggle(value: string) {
    if (selected.includes(value)) {
      onChange(selected.filter((g) => g !== value));
    } else {
      onChange([...selected, value]);
    }
  }

  return (
    <div className="selector">
      <span className="selector-label">Goals</span>
      <div className="chip-group">
        {GOAL_OPTIONS.map((goal) => (
          <button
            key={goal.value}
            type="button"
            className={`chip ${selected.includes(goal.value) ? "selected" : ""}`}
            onClick={() => toggle(goal.value)}
          >
            {goal.label}
          </button>
        ))}
      </div>
    </div>
  );
}
