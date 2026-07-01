import { Link } from "react-router-dom";
import type { ScheduledWorkout } from "../../api/types";
import "./DayCell.css";

interface DayCellProps {
  date: Date;
  inCurrentMonth: boolean;
  isToday: boolean;
  workout?: ScheduledWorkout;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "Scheduled",
  completed: "Done",
  skipped: "Skipped",
};

export function DayCell({ date, inCurrentMonth, isToday, workout }: DayCellProps) {
  const dayNumber = date.getDate();

  const content = (
    <div
      className={`day-cell ${inCurrentMonth ? "" : "day-cell-outside"} ${isToday ? "day-cell-today" : ""}`}
    >
      <span className="day-cell-number">{dayNumber}</span>
      {workout && (
        <div className={`day-cell-workout day-cell-${workout.status}`}>
          <span className="day-cell-workout-label">{workout.label}</span>
          <span className="day-cell-workout-status">{STATUS_LABEL[workout.status]}</span>
        </div>
      )}
    </div>
  );

  if (!workout) {
    return content;
  }

  return (
    <Link to={`/workout/${workout.id}`} className="day-cell-link">
      {content}
    </Link>
  );
}
