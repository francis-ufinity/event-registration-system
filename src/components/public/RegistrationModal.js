import { useState, useEffect } from "react";
import { useApp } from "../../contexts/AppContext";

const EMPTY_FORM = { name: "", email: "", phone: "" };

export default function RegistrationModal({ event, onClose }) {
  const { registerForEvent, isEventOpen } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const open = isEventOpen(event);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Full name is required.";
    if (!form.email.trim()) {
      errs.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = "Please enter a valid email address.";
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
    if (!open) return;
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setIsSubmitting(true);
    try {
      await registerForEvent(event.id, { ...form, email: form.email.trim() });
      setSuccess(true);
    } catch (err) {
      if (err.status === 409) {
        setErrors({ email: err.message });
      } else {
        setErrors({ submit: err.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal">
        <div className="modal-header">
          <h2>Event Registration</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            &#10005;
          </button>
        </div>

        <div className="modal-event-info">
          <strong>{event.name}</strong>
          <span>
            {new Date(event.dateTime).toLocaleString(undefined, {
              dateStyle: "long",
              timeStyle: "short",
            })}
          </span>
          <span>{event.address}</span>
        </div>

        {success ? (
          <div className="modal-success">
            <div className="success-icon">&#10003;</div>
            <h3>You&apos;re registered!</h3>
            <p>
              Successfully registered for <strong>{event.name}</strong>.
            </p>
            <p className="success-sub">
              Confirmation sent to <strong>{form.email}</strong>.
            </p>
            <button className="btn btn-primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-form-body">
              <div className="form-group">
                <label htmlFor="reg-name">Full Name *</label>
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={errors.name ? "error" : ""}
                  autoFocus
                />
                {errors.name && (
                  <span className="error-msg">{errors.name}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-email">Email Address *</label>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className={errors.email ? "error" : ""}
                />
                {errors.email && (
                  <span className="error-msg">{errors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reg-phone">Phone Number (Optional)</label>
                <input
                  id="reg-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+65 9123 4567"
                />
              </div>
            </div>

            <div className="modal-actions">
              {errors.submit && (
                <p className="error-msg" style={{ marginRight: "auto" }}>
                  {errors.submit}
                </p>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Registering…" : "Confirm Registration"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
