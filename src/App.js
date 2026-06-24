import { useState } from "react";
import { AppProvider } from "./contexts/AppContext";
import EmployeePortal from "./components/employee/EmployeePortal";
import PublicPortal from "./components/public/PublicPortal";
import "./App.css";

function App() {
  const [portal, setPortal] = useState("public");

  return (
    <AppProvider>
      <div className="app">
        <header className="app-header">
          <div className="app-header-content">
            <div className="app-logo">
              <span className="logo-icon" aria-hidden="true">
                &#128197;
              </span>
              <span className="logo-text">EventHub</span>
            </div>
            <nav className="portal-nav" aria-label="Portal switcher">
              <button
                className={`portal-btn${portal === "public" ? " active" : ""}`}
                onClick={() => setPortal("public")}
              >
                Public Portal
              </button>
              <button
                className={`portal-btn${portal === "employee" ? " active" : ""}`}
                onClick={() => setPortal("employee")}
              >
                Employee Portal
              </button>
            </nav>
          </div>
        </header>

        <main className="app-main">
          {portal === "public" ? <PublicPortal /> : <EmployeePortal />}
        </main>
      </div>
    </AppProvider>
  );
}

export default App;
