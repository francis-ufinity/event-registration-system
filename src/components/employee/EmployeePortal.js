import { useState } from "react";
import CreateEventForm from "./CreateEventForm";
import EventReports from "./EventReports";

export default function EmployeePortal() {
  const [tab, setTab] = useState("create");

  return (
    <div className="employee-portal">
      <div className="portal-header">
        <h1>Employee Portal</h1>
        <p>Create and manage events, view registration reports</p>
      </div>

      <div className="tab-bar">
        <button
          className={`tab-btn ${tab === "create" ? "active" : ""}`}
          onClick={() => setTab("create")}
        >
          + Create Event
        </button>
        <button
          className={`tab-btn ${tab === "reports" ? "active" : ""}`}
          onClick={() => setTab("reports")}
        >
          &#128202; Manage Events
        </button>
      </div>

      <div className="tab-content">
        {tab === "create" ? <CreateEventForm /> : <EventReports />}
      </div>
    </div>
  );
}
