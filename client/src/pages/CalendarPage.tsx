import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarGrid } from "../components/calendar/CalendarGrid";
import { useActivePlan } from "../hooks/usePlans";
import { useScheduleRange } from "../hooks/useSchedule";
import { toIsoDate } from "../utils/date";
import "./CalendarPage.css";

const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

export function CalendarPage() {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const { data: activePlan, isLoading: planLoading } = useActivePlan();

  const { gridStart, gridEnd } = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(end.getDate() + 41);
    return { gridStart: start, gridEnd: end };
  }, [month]);

  const { data: workouts = [], isLoading } = useScheduleRange(toIsoDate(gridStart), toIsoDate(gridEnd));

  function shiftMonth(delta: number) {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  }

  if (!planLoading && !activePlan) {
    return (
      <div className="empty-state card">
        <h2>No active plan yet</h2>
        <p>Generate a workout plan to see it laid out on your calendar.</p>
        <Link to="/plan/new" className="btn btn-primary" style={{ marginTop: 16 }}>
          Create a Plan
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header calendar-header">
        <div>
          <h1>Calendar</h1>
          <p>Your scheduled workouts for the month.</p>
        </div>
        <div className="calendar-nav">
          <button className="btn btn-secondary" onClick={() => shiftMonth(-1)}>
            ←
          </button>
          <span className="calendar-month-label">{MONTH_FORMAT.format(month)}</span>
          <button className="btn btn-secondary" onClick={() => shiftMonth(1)}>
            →
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="spinner-state">Loading schedule...</div>
      ) : (
        <div className="card calendar-card">
          <CalendarGrid month={month} workouts={workouts} />
        </div>
      )}
    </div>
  );
}
