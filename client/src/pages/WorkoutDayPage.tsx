import { Link, useParams } from "react-router-dom";
import { ExerciseCard } from "../components/workout/ExerciseCard";
import { useScheduledWorkout, useUpdateScheduledStatus } from "../hooks/useSchedule";
import "./WorkoutDayPage.css";

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" });

export function WorkoutDayPage() {
  const { id } = useParams();
  const scheduledId = id ? Number(id) : undefined;
  const { data: workout, isLoading } = useScheduledWorkout(scheduledId);
  const updateStatus = useUpdateScheduledStatus();

  if (isLoading) {
    return <div className="spinner-state">Loading workout...</div>;
  }

  if (!workout) {
    return (
      <div className="empty-state card">
        <h2>Workout not found</h2>
        <Link to="/calendar" className="btn btn-secondary" style={{ marginTop: 16 }}>
          Back to Calendar
        </Link>
      </div>
    );
  }

  const date = new Date(`${workout.scheduledDate}T00:00:00`);

  return (
    <div>
      <div className="page-header">
        <Link to="/calendar" className="btn-ghost btn" style={{ paddingLeft: 0 }}>
          ← Back to Calendar
        </Link>
        <h1>{workout.label}</h1>
        <p>{DATE_FORMAT.format(date)}</p>
      </div>

      <div className="workout-status-row">
        {workout.bodyParts.map((bp) => (
          <span key={bp} className="badge badge-accent">
            {titleCase(bp)}
          </span>
        ))}
        <span className={`badge ${workout.status === "completed" ? "badge-accent" : workout.status === "skipped" ? "badge-warn" : ""}`}>
          {titleCase(workout.status)}
        </span>
      </div>

      <div className="workout-actions">
        <button
          className="btn btn-primary"
          disabled={updateStatus.isPending || workout.status === "completed"}
          onClick={() => updateStatus.mutate({ id: workout.id, status: "completed" })}
        >
          Mark Complete
        </button>
        <button
          className="btn btn-secondary"
          disabled={updateStatus.isPending || workout.status === "skipped"}
          onClick={() => updateStatus.mutate({ id: workout.id, status: "skipped" })}
        >
          Mark Skipped
        </button>
        {workout.status !== "pending" && (
          <button
            className="btn btn-ghost"
            disabled={updateStatus.isPending}
            onClick={() => updateStatus.mutate({ id: workout.id, status: "pending" })}
          >
            Reset
          </button>
        )}
      </div>

      <div className="workout-exercise-list">
        {workout.items.map((item) => (
          <ExerciseCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
