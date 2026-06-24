import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

const API_BASE = "http://localhost:4000";
const AppContext = createContext(null);

/** Thin fetch wrapper — throws an enriched Error on non-2xx responses. */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const raw = body.message ?? `Request failed (${res.status})`;
    const message = Array.isArray(raw) ? raw.join("; ") : raw;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return body;
}

export function AppProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  // { [eventId]: Registration[] }
  const [registrationsCache, setRegistrationsCache] = useState({});

  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    try {
      const data = await apiFetch("/events");
      setEvents(data);
    } finally {
      setEventsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const createEvent = async (eventData) => {
    const created = await apiFetch("/events", {
      method: "POST",
      body: JSON.stringify(eventData),
    });
    await loadEvents();
    return created;
  };

  const updateEvent = async (id, eventData) => {
    const updated = await apiFetch(`/events/${id}`, {
      method: "PATCH",
      body: JSON.stringify(eventData),
    });
    await loadEvents();
    return updated;
  };

  const registerForEvent = async (eventId, registrantData) => {
    const registration = await apiFetch(`/events/${eventId}/registrations`, {
      method: "POST",
      body: JSON.stringify(registrantData),
    });
    // Refresh events so registrationCount is up to date
    await loadEvents();
    // Update the cache if this event's registrations were already loaded
    setRegistrationsCache((prev) =>
      prev[eventId]
        ? { ...prev, [eventId]: [...prev[eventId], registration] }
        : prev,
    );
    return registration;
  };

  const loadEventRegistrations = useCallback(async (eventId) => {
    const data = await apiFetch(`/events/${eventId}/registrations`);
    setRegistrationsCache((prev) => ({ ...prev, [eventId]: data }));
  }, []);

  const getEventRegistrations = (eventId) => registrationsCache[eventId] ?? [];

  const getRegistrationCount = (eventId) => {
    // Prefer the count from the events list (cheap, always current after loadEvents)
    const event = events.find((e) => e.id === eventId);
    if (event?.registrationCount !== undefined) return event.registrationCount;
    // Fall back to the cache length if the event list hasn't loaded yet
    return registrationsCache[eventId]?.length ?? 0;
  };

  const isEventOpen = (event) => {
    const now = new Date();
    const deadline = new Date(event.registrationDeadline);
    const count = getRegistrationCount(event.id);
    return deadline > now && count < event.capacity;
  };

  return (
    <AppContext.Provider
      value={{
        events,
        eventsLoading,
        loadEvents,
        createEvent,
        updateEvent,
        registerForEvent,
        loadEventRegistrations,
        getEventRegistrations,
        getRegistrationCount,
        isEventOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
};
