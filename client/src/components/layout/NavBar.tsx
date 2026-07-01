import { NavLink } from "react-router-dom";
import "./NavBar.css";

export function NavBar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="navbar-logo">
          Vital<span>Plan</span>
        </span>
        <nav className="navbar-links">
          <NavLink to="/calendar" className={({ isActive }) => (isActive ? "active" : "")}>
            Calendar
          </NavLink>
          <NavLink to="/plan" className={({ isActive }) => (isActive ? "active" : "")}>
            My Plan
          </NavLink>
          <NavLink to="/plan/new" className={({ isActive }) => (isActive ? "active" : "")}>
            New Plan
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
