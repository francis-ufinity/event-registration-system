# EventHub — Event Registration System

A web application for managing events and registrations, built with
React 19. It consists of two portals: an **Employee Portal** for staff
to create and manage events, and a **Public Portal** for the general
public to browse and register for events.

---

## Features

### Employee Portal

- **Create Event** — add a new event with name, date & time, address,
  registration deadline, handler, and capacity
- **Edit Event** — update any event's details at any time
- **Manage Events** — view all events in a table with live status
  badges (Open / Closed / Full) and summary statistics
- **Registration Reports** — drill into any event to see the full list
  of registrants with their name, email, phone, and registration time

### Public Portal

- **Browse Events** — view all events or filter to only those open for
  registration
- **Register** — submit name, email, and optional phone number; the
  system prevents duplicate registrations per email per event
- **Live availability** — spot count and status update in real time as
  registrations come in

### Registration Rules

An event is open for registration when **both** of the following are
true:

- The registration deadline has not passed
- The capacity limit has not been reached

---

## Tech Stack

| Layer    | Technology                        |
| -------- | --------------------------------- |
| Frontend | React 19, CSS custom properties   |
| Backend  | NestJS 10, TypeORM 0.3            |
| Database | SQLite via `better-sqlite3` (dev) |
| State    | React Context + `useState`        |
| Tooling  | Create React App, NestJS CLI      |

---

## Project Structure

```
event-registration-system/
├── src/                          # React frontend
│   ├── contexts/
│   │   └── AppContext.js         # Global state (localStorage)
│   ├── components/
│   │   ├── employee/
│   │   │   ├── EmployeePortal.js
│   │   │   ├── CreateEventForm.js
│   │   │   └── EventReports.js
│   │   └── public/
│   │       ├── PublicPortal.js
│   │       ├── EventCard.js
│   │       └── RegistrationModal.js
│   ├── App.js
│   └── App.css
└── backend/                      # NestJS backend
    └── src/
        ├── events/
        │   ├── dto/              # create-event, update-event
        │   ├── event.entity.ts
        │   ├── events.controller.ts
        │   ├── events.service.ts
        │   └── events.module.ts
        ├── registrations/
        │   ├── dto/              # create-registration
        │   ├── registration.entity.ts
        │   ├── registrations.controller.ts
        │   ├── registrations.service.ts
        │   └── registrations.module.ts
        ├── app.module.ts
        └── main.ts
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Frontend

```bash
npm install
npm start
```

Opens at [http://localhost:3000](http://localhost:3000). Currently
uses `localStorage` — see **Connecting Frontend to Backend** below to
switch to the API.

### Backend

```bash
cd backend
npm install
npm run start:dev
```

Runs at [http://localhost:4000](http://localhost:4000). A `data.sqlite`
file is created automatically on first run.

---

## API Reference

Base URL: `http://localhost:4000`

### Events

| Method   | Path          | Description                                |
| -------- | ------------- | ------------------------------------------ |
| `GET`    | `/events`     | List all events (with `registrationCount`) |
| `GET`    | `/events/:id` | Get one event with full registrations      |
| `POST`   | `/events`     | Create an event                            |
| `PATCH`  | `/events/:id` | Update an event                            |
| `DELETE` | `/events/:id` | Delete an event                            |

**Event body fields:**

```json
{
  "name": "Annual Tech Conference",
  "dateTime": "2026-09-15T09:00:00.000Z",
  "address": "Suntec City, Singapore",
  "registrationDeadline": "2026-09-10T23:59:00.000Z",
  "handler": "Jane Smith",
  "capacity": 200
}
```

### Registrations

| Method   | Path                             | Description                |
| -------- | -------------------------------- | -------------------------- |
| `GET`    | `/events/:eventId/registrations` | List registrants for event |
| `POST`   | `/events/:eventId/registrations` | Register for event         |
| `DELETE` | `/registrations/:id`             | Cancel a registration      |

**Registration body fields:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+65 9123 4567"
}
```

**Business rules enforced by the API:**

- `400` if registration deadline has passed
- `400` if event is at full capacity
- `409` if the email is already registered for the event
- `404` if the event or registration ID does not exist

---

## Connecting Frontend to Backend

The frontend currently reads and writes directly to `localStorage`.
To connect it to the backend, replace the functions in
`src/contexts/AppContext.js` (`createEvent`, `updateEvent`,
`registerForEvent`, etc.) with `fetch` calls to the API endpoints
above.

---

## POC Gaps

This prototype omits the following for a production-ready POC:

- **Authentication** — the Employee Portal is open to anyone; a
  login system with role-based access (employee vs. admin) is needed
- **Database** — replace SQLite with a production database (e.g.
  PostgreSQL) so data persists reliably across deployments
- **Email notifications** — send confirmation emails to registrants
  and reminder emails ahead of the event date
- **Delete event** — ability to cancel or remove events, with handling
  for existing registrations
- **Cancel registration** — allow registrants to withdraw before the
  deadline
- **Input sanitisation & rate limiting** — server-side validation and
  protection against spam registrations
- **Export** — download the registrant list as CSV for offline use
