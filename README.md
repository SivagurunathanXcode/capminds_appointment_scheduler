# CAPMINDS — Appointment Scheduler

A responsive clinic appointment scheduling app built with plain **HTML, CSS, and JavaScript** — no frameworks, no libraries, no build step.

**Live demo:** https://sivagurunathanxcode.github.io/capminds_appointment_scheduler/

## Features

- **Calendar view** — month grid with appointments shown as colored chips on their scheduled date, including patient name and time.
- **Practice Dashboard** — searchable/filterable table of all appointments (search by patient, search by doctor, filter by date range).
- **Book Appointment** — modal form to schedule a new appointment (Patient Name, Doctor Name, Hospital Name, Specialty, Date, Time, Reason) with inline field validation.
- **Edit / Delete** — update or remove any appointment from either the calendar or the dashboard table, with a confirmation dialog before delete.
- **Add Note** — attach a free-text note to any appointment.
- **Instant sync** — saving, editing, deleting, or noting an appointment anywhere in the app updates both the calendar and the dashboard immediately.
- **Persistent storage** — all data is saved to the browser's `localStorage`, so appointments survive a page refresh (no backend required).
- **Fully responsive** — works on mobile, tablet, and desktop screen sizes.

## Tech Stack

- HTML5
- CSS3 (custom properties / CSS variables, Flexbox, Grid)
- Vanilla JavaScript (ES6+, no frameworks or libraries)
- Browser `localStorage` for persistence

## Project Structure

```
capminds_appointment_scheduler/
├── index.html
├── assets/
│   └── icons/              # UI icons (calendar, users, edit, delete, etc.)
├── css/
│   ├── style.css           # base styles, variables, buttons
│   ├── layout.css          # app shell layout
│   ├── header.css          # top navigation bar
│   ├── sidebar.css         # left sidebar navigation
│   ├── calendar.css        # calendar grid + appointment chips
│   ├── dashboard.css       # appointment table + filters
│   ├── modal.css           # all modal dialogs
│   └── responsive.css      # mobile/tablet breakpoints
└── js/
    ├── utils.js             # date/time formatting, id generation, HTML escaping
    ├── storage.js           # localStorage read/write (single source of truth)
    ├── modal.js             # booking form, details, delete-confirm, note modals
    ├── calendar.js          # calendar rendering
    ├── dashboard.js         # dashboard table rendering + filters
    └── app.js                # sidebar navigation + app bootstrap
```

## Getting Started

No build tools or dependencies required.

1. Clone the repository:
   ```bash
   git clone https://github.com/SivagurunathanXcode/capminds_appointment_scheduler.git
   ```
2. Open `index.html` directly in a browser, **or** serve it locally:
   ```bash
   cd capminds_appointment_scheduler
   npx serve .
   ```

## How It Works

- `Storage` is the only module that touches `localStorage`; every other module reads/writes appointments through it.
- Whenever an appointment is added, edited, deleted, or noted, a custom `appointments:changed` event is dispatched on `document`.
- Both `calendar.js` and `dashboard.js` listen for that event and simply re-render themselves — neither view needs to know the other exists, which keeps them in sync automatically.

## Known Limitations

- Only the Month calendar view is functional; the Week/Day dropdown options are present in the UI but not yet implemented.
- No double-booking / conflict detection between appointments.
- Doctor Name and Hospital Name are currently fixed dropdown lists rather than dynamically managed records.

## License

This project is open for personal and educational use.
