import { useState } from "react";
import { useApp } from "../../contexts/AppContext";
import EventCard from "./EventCard";
import RegistrationModal from "./RegistrationModal";

export default function PublicPortal() {
  const { events, isEventOpen, eventsLoading } = useApp();
  const [filter, setFilter] = useState("open");
  const [selectedEvent, setSelectedEvent] = useState(null);

  const displayed = filter === "open" ? events.filter(isEventOpen) : events;

  return (
    <div className="public-portal">
      <div className="portal-header">
        <h1>Upcoming Events</h1>
        <p>Browse and register for upcoming events</p>
      </div>

      <div className="filter-bar">
        <button
          className={`filter-btn${filter === "open" ? " active" : ""}`}
          onClick={() => setFilter("open")}
        >
          Open for Registration
        </button>
        <button
          className={`filter-btn${filter === "all" ? " active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All Events
        </button>
      </div>

      {eventsLoading ? (
        <p className="empty-text">Loading events…</p>
      ) : displayed.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            &#128229;
          </div>
          <h3>
            {filter === "open"
              ? "No events open for registration"
              : "No events available"}
          </h3>
          <p>
            {filter === "open"
              ? "There are currently no events accepting registrations."
              : "Events will appear here once they are created."}
          </p>
          {filter === "open" && events.length > 0 && (
            <button
              className="btn btn-outline"
              onClick={() => setFilter("all")}
            >
              View All Events
            </button>
          )}
        </div>
      ) : (
        <div className="events-grid">
          {displayed.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onRegister={() => setSelectedEvent(event)}
            />
          ))}
        </div>
      )}

      {selectedEvent && (
        <RegistrationModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}
