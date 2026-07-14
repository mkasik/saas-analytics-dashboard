# Pulseboard — SaaS Analytics Dashboard

A real-time analytics dashboard built with a TypeScript/React frontend and a PHP/MySQL JSON API backend — interactive charts, a filterable data explorer with CSV export, and role-based user management.

## Features

- **Live overview dashboard** — revenue, monthly revenue, signups with conversion rate, and an "active today" pulse, all polling the API on an interval with a Live/Paused toggle
- **Interactive charts** (Recharts) — 30-day events/revenue area chart, traffic-by-source and device-breakdown donut charts, top event types bar chart
- **Data Explorer** — paginated, filterable raw event table (event type, source, device, date range) with a one-click CSV export
- **User management** — admins can invite teammates and assign them a role
- **Role-based access control** — three tiers enforced on both the API and the UI:
  - `viewer` — dashboard only
  - `editor` — dashboard + Data Explorer
  - `admin` — everything, plus user management

## Tech Stack

- **Frontend:** React 18, TypeScript, React Router, Tailwind CSS, Recharts, Axios, Vite
- **Backend:** PHP 8, PDO/MySQL, [firebase/php-jwt](https://github.com/firebase/php-jwt) for stateless JWT auth — plain JSON endpoints under `/api`, no framework
- **Auth:** JWT bearer tokens (no server-side sessions), verified and re-checked against the database on every request so a deactivated account loses access immediately

## Project Structure

```
├── backend/
│   ├── api/                # auth, me, users, user, events, events_export, stats — one file per endpoint
│   ├── includes/            # response helpers, JWT encode/decode, auth guards (currentUser/requireRole)
│   ├── bootstrap.php        # CORS + JSON headers, shared requires, included by every endpoint
│   ├── config.php           # DB + JWT config (reads from env, falls back to local defaults)
│   ├── db.php                # PDO connection singleton
│   ├── install.php          # one-time DB installer (creates tables + first admin)
│   └── seed.php              # generates ~90 days of realistic demo event data
├── frontend/
│   ├── src/pages/            # Login, Dashboard, Explorer, Users
│   ├── src/components/       # Layout (sidebar), StatCard, route guards
│   ├── src/context/          # AuthContext (JWT session)
│   └── src/api/client.ts     # Axios instance with auth interceptor
```

## Setup

### Backend

```bash
cd backend
composer install
```

1. Create a MySQL database.
2. Set `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`, `JWT_SECRET`, `CORS_ORIGIN` as environment variables (or edit the defaults in `config.php`).
3. Visit `install.php` once in a browser to create the schema and your first admin account, then delete or rename it.
4. Run `php seed.php` to populate ~90 days of demo analytics events so the dashboard isn't empty.
5. Serve the API, e.g. `php -S localhost:8000` from the `backend/` directory for local development.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env    # points at the backend API, defaults to localhost:8000
npm run dev
```

The app runs at `http://localhost:5174` and expects the API at `http://localhost:8000/api` by default.

## Notes on "Real-Time"

The dashboard polls `/api/stats.php` every 15 seconds while "Live" is enabled (toggle in the top bar) rather than using a WebSocket connection — this keeps the deployment footprint to a plain PHP host with no persistent-connection infrastructure required, while still giving the dashboard a genuinely live feel.
