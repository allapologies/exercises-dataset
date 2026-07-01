import { useState } from "react";
import type { PlanExerciseItem } from "../../api/types";
import { useExercise } from "../../hooks/useExercises";
import "./ExerciseCard.css";

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

interface ExerciseCardProps {
  item: PlanExerciseItem;
}

export function ExerciseCard({ item }: ExerciseCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { data: exercise } = useExercise(expanded ? item.exerciseId : undefined);

  return (
    <div className="exercise-card card">
      <button className="exercise-card-header" onClick={() => setExpanded((v) => !v)}>
        <div>
          <div className="exercise-card-name">{titleCase(item.exerciseName)}</div>
          <div className="exercise-card-meta">
            <span className="badge badge-accent">{titleCase(item.category)}</span>
            <span className="badge">{titleCase(item.equipment)}</span>
            <span className="badge">
              {item.targetSets} × {item.targetReps}
            </span>
          </div>
        </div>
        <span className="exercise-card-chevron">{expanded ? "−" : "+"}</span>
      </button>
      {expanded && (
        <div className="exercise-card-body">
          {!exercise && <p className="field-hint">Loading instructions...</p>}
          {exercise && exercise.steps.en && exercise.steps.en.length > 0 ? (
            <ol className="exercise-steps">
              {exercise.steps.en.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          ) : exercise ? (
            <p>{exercise.instructions.en}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
