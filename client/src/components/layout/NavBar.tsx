import { NavLink } from "react-router-dom";
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES, useLanguage } from "../../context/LanguageContext";
import type { LanguageCode } from "../../context/LanguageContext";
import "./NavBar.css";

export function NavBar() {
  const { language, setLanguage } = useLanguage();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="navbar-logo">
          Vital<span>Plan</span>
        </span>
        <div className="navbar-right">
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
          <select
            className="navbar-language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            aria-label="Exercise instructions language"
          >
            {SUPPORTED_LANGUAGES.map((code) => (
              <option key={code} value={code}>
                {LANGUAGE_LABELS[code]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
