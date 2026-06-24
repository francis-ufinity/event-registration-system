import { useState } from "react";
import { useApp } from "../../contexts/AppContext";

function toDatetimeLocal(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const EMPTY_FORM = {
  name: "",
  dateTime: "",
  address: "",
  registrationDeadline: "",
  handler: "",
  capacity: "",
};

export default function CreateEventForm({ eventToEdit, onSaved }) {
  const { createEvent, updateEvent } = useApp();
  const isEditing = Boolean(eventToEdit);

  const [form, setForm] = useState(() =>
    isEditing
      ? {
          name: eventToEdit.name,
          dateTime: toDatetimeLocal(eventToEdit.dateTime),
          address: eventToEdit.address,
          registrationDeadline: toDatetimeLocal(
            eventToEdit.registrationDeadline,
          ),
          handler: eventToEdit.handler,
          capacity: String(eventToEdit.capacity),
        }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = useState({});
  const [successName, setSuccessName] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Event name is required.";
    if (!form.dateTime) {
      errs.dateTime = "Date & time is required.";
    }
    if (!form.address.trim()) errs.address = "Address is required.";
    if (!form.registrationDeadline) {
      errs.registrationDeadline = "Registration deadline is required.";
    } else if (
      form.dateTime &&
      new Date(form.registrationDeadline) >= new Date(form.dateTime)
    ) {
      errs.registrationDeadline =
        "Deadline must be before the event date & time.";
    }
    if (!form.handler.trim()) errs.handler = "Handler name is required.";
    if (!form.capacity) {
      errs.capacity = "Capacity is required.";
    } else if (parseInt(form.capacity, 10) < 1) {
      errs.capacity = "Capacity must be at least 1.";
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsSubmitting(true);
    try {
      const data = { ...form, capacity: parseInt(form.capacity, 10) };
      if (isEditing) {
        await updateEvent(eventToEdit.id, data);
        onSaved && onSaved(eventToEdit.id);
      } else {
        const event = await createEvent(data);
        setSuccessName(event.name);
        setForm(EMPTY_FORM);
        setErrors({});
      }
    } catch (err) {
      setErrors((prev) => ({ ...prev, submit: err.message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    if (isEditing) {
      onSaved && onSaved(null);
    } else {
      setForm(EMPTY_FORM);
      setErrors({});
      setSuccessName(null);
    }
  };

  return (
    <div className="create-event-form">
      {successName && (
        <div className="alert alert-success">
          &#10003;&nbsp; Event &ldquo;<strong>{successName}</strong>&rdquo;
          created successfully!
        </div>
      )}

      <div className="card">
        <h2>{isEditing ? "Edit Event" : "Create New Event"}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="name">Event Name *</label>
              <input
                id="name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Annual Tech Conference 2026"
                className={errors.name ? "error" : ""}
              />
              {errors.name && <span className="error-msg">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="dateTime">Date &amp; Time *</label>
              <input
                id="dateTime"
                type="datetime-local"
                name="dateTime"
                value={form.dateTime}
                onChange={handleChange}
                className={errors.dateTime ? "error" : ""}
              />
              {errors.dateTime && (
                <span className="error-msg">{errors.dateTime}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="registrationDeadline">
                Registration Deadline *
              </label>
              <input
                id="registrationDeadline"
                type="datetime-local"
                name="registrationDeadline"
                value={form.registrationDeadline}
                onChange={handleChange}
                className={errors.registrationDeadline ? "error" : ""}
              />
              {errors.registrationDeadline && (
                <span className="error-msg">{errors.registrationDeadline}</span>
              )}
            </div>

            <div className="form-group full-width">
              <label htmlFor="address">Address / Location *</label>
              <input
                id="address"
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="e.g. Suntec City Convention Centre, Singapore"
                className={errors.address ? "error" : ""}
              />
              {errors.address && (
                <span className="error-msg">{errors.address}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="handler">Handler (Employee in Charge) *</label>
              <input
                id="handler"
                type="text"
                name="handler"
                value={form.handler}
                onChange={handleChange}
                placeholder="e.g. Jane Smith"
                className={errors.handler ? "error" : ""}
              />
              {errors.handler && (
                <span className="error-msg">{errors.handler}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="capacity">Capacity (Max Registrations) *</label>
              <input
                id="capacity"
                type="number"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="e.g. 200"
                min="1"
                className={errors.capacity ? "error" : ""}
              />
              {errors.capacity && (
                <span className="error-msg">{errors.capacity}</span>
              )}
            </div>
          </div>

          {errors.submit && (
            <p className="error-msg" style={{ marginBottom: 12 }}>
              {errors.submit}
            </p>
          )}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClear}
              disabled={isSubmitting}
            >
              {isEditing ? "Cancel" : "Clear"}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Saving…"
                : isEditing
                  ? "Save Changes"
                  : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
