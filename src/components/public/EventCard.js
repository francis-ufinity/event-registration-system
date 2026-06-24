import { useApp } from "../../contexts/AppContext";

export default function EventCard({ event, onRegister }) {
  const { getRegistrationCount, isEventOpen } = useApp();
  const count = getRegistrationCount(event.id);
  const open = isEventOpen(event);
  const spotsLeft = event.capacity - count;

  const now = new Date();
  const isPastDeadline = new Date(event.registrationDeadline) <= now;
  const isFull = count >= event.capacity;

  const statusBadge = isFull ? (
    <span className="badge badge-full">Full</span>
  ) : isPastDeadline ? (
    <span className="badge badge-closed">Closed</span>
  ) : (
    <span className="badge badge-open">Open</span>
  );

  const spotsLabel = isFull
    ? "No spots available"
    : isPastDeadline
      ? "Registration closed"
      : `${spotsLeft} spot${spotsLeft !== 1 ? "s" : ""} left`;

  return (
    <div className={`event-card${!open ? " event-card-closed" : ""}`}>
      <div className="event-card-header">
        <h3>{event.name}</h3>
        {statusBadge}
      </div>

      <div className="event-card-body">
        <div className="event-info-item">
          <span className="info-icon" aria-hidden="true">
            &#128197;
          </span>
          <span>
            {new Date(event.dateTime).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </div>
        <div className="event-info-item">
          <span className="info-icon" aria-hidden="true">
            &#128205;
          </span>
          <span>{event.address}</span>
        </div>
        <div className="event-info-item">
          <span className="info-icon" aria-hidden="true">
            &#128100;
          </span>
          <span>Handler: {event.handler}</span>
        </div>
        <div className="event-info-item">
          <span className="info-icon" aria-hidden="true">
            &#8987;
          </span>
          <span>
            Register by:{" "}
            {new Date(event.registrationDeadline).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </div>
        <div className="event-info-item">
          <span className="info-icon" aria-hidden="true">
            &#128101;
          </span>
          <span>
            {spotsLabel} ({count}/{event.capacity})
          </span>
        </div>
      </div>

      {open && (
        <div className="event-card-footer">
          <button className="btn btn-primary btn-full" onClick={onRegister}>
            Register Now
          </button>
        </div>
      )}
    </div>
  );
}
