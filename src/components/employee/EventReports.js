import { useState, useEffect } from "react";
import { useApp } from "../../contexts/AppContext";
import CreateEventForm from "./CreateEventForm";

function getEventStatus(event, count) {
  const now = new Date();
  const deadline = new Date(event.registrationDeadline);
  if (count >= event.capacity) return { label: "Full", cls: "badge-full" };
  if (deadline <= now) return { label: "Closed", cls: "badge-closed" };
  return { label: "Open", cls: "badge-open" };
}

function EventDetail({ event, onBack, onEdit }) {
  const {
    getEventRegistrations,
    getRegistrationCount,
    loadEventRegistrations,
  } = useApp();
  const [loadingRegs, setLoadingRegs] = useState(true);

  useEffect(() => {
    setLoadingRegs(true);
    loadEventRegistrations(event.id).finally(() => setLoadingRegs(false));
  }, [event.id, loadEventRegistrations]);

  const registrations = getEventRegistrations(event.id);
  const count = getRegistrationCount(event.id);
  const status = getEventStatus(event, count);

  return (
    <div>
      <button className="btn-back" onClick={onBack}>
        &#8592; Back to Events
      </button>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="event-detail-header">
          <div className="event-detail-title-row">
            <h2>{event.name}</h2>
            <span className={`badge ${status.cls}`}>{status.label}</span>
            <button
              className="btn btn-sm btn-outline"
              style={{ marginLeft: "auto" }}
              onClick={onEdit}
            >
              Edit Event
            </button>
          </div>
          <div className="event-meta-grid">
            <div>
              <span className="meta-label">Date &amp; Time</span>
              <span>{new Date(event.dateTime).toLocaleString()}</span>
            </div>
            <div>
              <span className="meta-label">Registration Deadline</span>
              <span>
                {new Date(event.registrationDeadline).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="meta-label">Location</span>
              <span>{event.address}</span>
            </div>
            <div>
              <span className="meta-label">Handler</span>
              <span>{event.handler}</span>
            </div>
            <div>
              <span className="meta-label">Registrations / Capacity</span>
              <span>
                {count} / {event.capacity}
              </span>
            </div>
            <div>
              <span className="meta-label">Created At</span>
              <span>{new Date(event.createdAt).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Registrations ({count})</h3>
        {loadingRegs ? (
          <p className="empty-text">Loading registrations…</p>
        ) : registrations.length === 0 ? (
          <p className="empty-text">No registrations yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Registered At</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.phone || "—"}</td>
                    <td>{new Date(r.registeredAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function EventReports() {
  const { events, getRegistrationCount } = useApp();
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const selectedEvent = events.find((e) => e.id === selectedId);
  const editingEvent = events.find((e) => e.id === editingId);

  // Edit view
  if (editingEvent) {
    return (
      <div>
        <CreateEventForm
          eventToEdit={editingEvent}
          onSaved={(savedId) => {
            setEditingId(null);
            // Return to detail view of the saved event if triggered from detail
            if (savedId) setSelectedId(savedId);
          }}
        />
      </div>
    );
  }

  if (selectedEvent) {
    return (
      <EventDetail
        event={selectedEvent}
        onBack={() => setSelectedId(null)}
        onEdit={() => {
          setSelectedId(null);
          setEditingId(selectedEvent.id);
        }}
      />
    );
  }

  const totalRegistrations = events.reduce(
    (sum, e) => sum + getRegistrationCount(e.id),
    0,
  );
  const now = new Date();
  const openCount = events.filter((e) => {
    const deadline = new Date(e.registrationDeadline);
    const count = getRegistrationCount(e.id);
    return deadline > now && count < e.capacity;
  }).length;

  return (
    <div className="event-reports">
      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-value">{events.length}</span>
          <span className="stat-label">Total Events</span>
        </div>
        <div className="stat-card">
          <span className="stat-value stat-green">{openCount}</span>
          <span className="stat-label">Open for Registration</span>
        </div>
        <div className="stat-card">
          <span className="stat-value stat-blue">{totalRegistrations}</span>
          <span className="stat-label">Total Registrations</span>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="card empty-state">
          <p>
            No events yet. Switch to <strong>Create Event</strong> to add one.
          </p>
        </div>
      ) : (
        <div className="card">
          <h3>All Events</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Event Name</th>
                  <th>Date &amp; Time</th>
                  <th>Deadline</th>
                  <th>Handler</th>
                  <th>Registrations</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => {
                  const count = getRegistrationCount(event.id);
                  const status = getEventStatus(event, count);
                  return (
                    <tr key={event.id}>
                      <td>
                        <strong>{event.name}</strong>
                      </td>
                      <td>{new Date(event.dateTime).toLocaleString()}</td>
                      <td>
                        {new Date(event.registrationDeadline).toLocaleString()}
                      </td>
                      <td>{event.handler}</td>
                      <td>
                        {count} / {event.capacity}
                      </td>
                      <td>
                        <span className={`badge ${status.cls}`}>
                          {status.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => setSelectedId(event.id)}
                          >
                            View
                          </button>
                          <button
                            className="btn btn-sm btn-primary"
                            onClick={() => setEditingId(event.id)}
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
