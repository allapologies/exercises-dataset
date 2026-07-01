import type { ScheduledWorkout } from "../../api/types";
import { toIsoDate } from "../../utils/date";
import { DayCell } from "./DayCell";
import "./CalendarGrid.css";

interface CalendarGridProps {
  month: Date;
  workouts: ScheduledWorkout[];
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarGrid({ month, workouts }: CalendarGridProps) {
  const workoutsByDate = new Map(workouts.map((w) => [w.scheduledDate, w]));

  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: Date[] = [];
  const cursor = new Date(gridStart);
  while (cells.length < 42) {
    cells.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return (
    <div className="calendar-grid">
      <div className="calendar-weekdays">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="calendar-weekday">
            {label}
          </div>
        ))}
      </div>
      <div className="calendar-days">
        {cells.map((date) => (
          <DayCell
            key={toIsoDate(date)}
            date={date}
            inCurrentMonth={date.getMonth() === month.getMonth()}
            isToday={date.getTime() === today.getTime()}
            workout={workoutsByDate.get(toIsoDate(date))}
          />
        ))}
      </div>
    </div>
  );
}
