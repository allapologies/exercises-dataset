import { Navigate, Route, Routes } from "react-router-dom";
import { NavBar } from "./components/layout/NavBar";
import { useActivePlan } from "./hooks/usePlans";
import { CalendarPage } from "./pages/CalendarPage";
import { PlanGeneratorPage } from "./pages/PlanGeneratorPage";
import { PlanSettingsPage } from "./pages/PlanSettingsPage";
import { WorkoutDayPage } from "./pages/WorkoutDayPage";

function RootRedirect() {
  const { data: activePlan, isLoading } = useActivePlan();
  if (isLoading) {
    return <div className="spinner-state">Loading...</div>;
  }
  return <Navigate to={activePlan ? "/calendar" : "/plan/new"} replace />;
}

function App() {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/plan/new" element={<PlanGeneratorPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/workout/:id" element={<WorkoutDayPage />} />
          <Route path="/plan" element={<PlanSettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
