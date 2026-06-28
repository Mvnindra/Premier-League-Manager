# ⚽ Premier League Management System

A full-stack web application for managing Premier League data — teams, players, fixtures, results, standings, and statistics. Built on a three-tier architecture with an Oracle database backend.

---

## Architecture

```
frontend/  (React 18 + Vite + Tailwind CSS + Framer Motion + Recharts)
    ↕  Axios + Vite dev-proxy
backend/   (Node.js + Express + oracledb v6 thin mode + JWT + Multer)
    ↕  SQL / PL/SQL calls via connection pool
Oracle DB  (Tables · Views · Procedures · Functions · Triggers · Sequences)
```

---

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | ≥ 18 | |
| npm | ≥ 9 | |
| Oracle Database | 19c / 21c / XE | Any edition |
| Oracle SQL*Plus or SQL Developer | Any | To run the SQL scripts |

> **No Oracle Instant Client required.** `oracledb` v6 runs in pure-JavaScript thin mode by default.

---

## 1. Database Setup

Run the SQL files **in order** against your Oracle schema:

```sql
-- In SQL*Plus or SQL Developer:
@01_create_tables.sql
@02_sample_data.sql
@03_queries.sql        -- creates the 5 reporting views
@04_procedures.sql     -- creates 5 stored procedures
@05_functions.sql      -- creates 5 PL/SQL functions
@06_triggers.sql       -- creates 5 triggers
```

After loading, your schema will contain:

| Object type | Count | Key objects |
|-------------|-------|-------------|
| Tables | 12 | league, team, player, matches, match_event, player_statistics … |
| Views | 5 | vw_league_table, vw_top_scorers, vw_top_assists, vw_fixture_results, vw_dashboard_summary |
| Stored Procedures | 5 | update_standings, schedule_match, update_match_result, register_player, transfer_player |
| Functions | 5 | calculate_points, goal_difference, top_scorer, league_leader, player_rating |
| Triggers | 5 | trg_matches_validate, trg_matches_no_duplicate, trg_match_result_standings, trg_match_event_validate, trg_match_event_update_stats |
| Sequences | 12 | seq_league, seq_team, seq_player … (one per table) |

**Sample credentials** seeded by `02_sample_data.sql`:

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Admin |
| viewer | viewer123 | Viewer |

---

## 2. Backend Setup

```bash
cd backend

# Copy environment template
cp .env.example .env
```

Edit `.env`:

```env
# Oracle connection (thin mode — no Instant Client needed)
DB_USER=your_oracle_username
DB_PASSWORD=your_oracle_password
DB_CONNECT_STRING=localhost:1521/XEPDB1   # format: host:port/service_name

# Connection pool
DB_POOL_MIN=2
DB_POOL_MAX=10
DB_POOL_INCREMENT=1

# JWT
JWT_SECRET=change_this_to_a_long_random_string_in_production
JWT_EXPIRES_IN=24h

# Server
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

> **Finding your connect string:** In SQL*Plus run `SHOW CON_NAME` and `SELECT VALUE FROM V$PARAMETER WHERE NAME='service_names'`. For Oracle XE the default is `localhost:1521/XEPDB1`.

```bash
npm install
npm run dev        # starts on http://localhost:5000
```

Health check: `GET http://localhost:5000/api/health`

---

## 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev        # starts on http://localhost:3000
```

The Vite dev server proxies all `/api/*` requests to the backend automatically — no CORS headers needed during development.

---

## 4. Running Both Together (from project root)

```bash
# From the project root directory
npm install          # installs concurrently at root level
npm run install:all  # installs backend + frontend dependencies
npm run dev          # starts both servers simultaneously
```

Then open **http://localhost:3000** in your browser.

---

## 5. Login

| Username | Password | Access |
|----------|----------|--------|
| `admin` | `admin123` | Full CRUD access |
| `viewer` | `viewer123` | Read-only access |

---

## 6. Feature Walkthrough

### Dashboard
Displays live Oracle data from `vw_dashboard_summary`: total teams, players, goals, upcoming fixtures, average goals per match. Includes a goals-per-club bar chart and top scorers/assists sidebar.

### Teams / Players / Managers / Stadiums / Referees
Full CRUD with real-time validation from Oracle check constraints. Player registration calls the `register_player()` stored procedure (auto-creates statistics row). Player transfers call `transfer_player()`.

### Fixtures
Lists all Scheduled matches from the `matches` table. Scheduling a new match calls the `schedule_match()` procedure which validates: season dates, team league membership, stadium ownership, duplicate detection.

### Match Results
Lists Completed matches with the scoreline. Updating a result calls `update_match_result()` which immediately fires `trg_match_result_standings` to rebuild `team_statistics` and `league_standings`.

### Match Events
Per-match event timeline. Adding an event (Goal, Yellow Card, etc.) triggers:
- `trg_match_event_validate` — validates player/team/assist relationships
- `trg_match_event_update_stats` — auto-increments `player_statistics` counters

### League Standings
Reads from `vw_league_table`. The Recalculate button calls `update_standings()` to rebuild the full standings from match results. Colour-coded by Champions League / Europa / Relegation zone.

### Player Statistics
Queries `vw_top_scorers` and `vw_top_assists` (views with `RANK()` window functions). Player rating is computed client-side matching the `player_rating()` function formula.

### Team Statistics
Queries `team_statistics` table with sortable columns and Recharts bar charts.

### Reports (Analytics)
Calls all 5 Oracle functions live:
- `top_scorer(league_id)` — returns top scorer as formatted string
- `league_leader(league_id)` — returns leading team name
- `calculate_points(wins, draws)` — interactive calculator
- `goal_difference(gf, ga)` — interactive calculator
- `player_rating(player_id)` — used in stats tables

### Settings
League management (full CRUD), system info panel, and live API health check.

---

## 7. API Reference Summary

All routes require `Authorization: Bearer <token>` except `POST /api/auth/login`.

| Category | Base path | Key endpoints |
|----------|-----------|---------------|
| Auth | `/api/auth` | POST /login · GET /me |
| Leagues | `/api/leagues` | GET, POST, PUT, DELETE |
| Teams | `/api/teams` | GET, POST, PUT, DELETE · POST /:id/logo |
| Managers | `/api/managers` | GET, POST, PUT, DELETE |
| Stadiums | `/api/stadiums` | GET, POST, PUT, DELETE |
| Players | `/api/players` | GET, POST, PUT, DELETE · POST /:id/transfer · POST /:id/photo |
| Referees | `/api/referees` | GET, POST, PUT, DELETE |
| Matches | `/api/matches` | GET · POST /schedule · PUT /:id/result · PUT /:id/cancel |
| Match Events | `/api/match-events` | GET · POST · DELETE · GET /match/:matchId |
| Statistics | `/api/statistics` | GET /players · /teams · /players/:id/rating |
| Standings | `/api/standings` | GET · GET /:leagueId · POST /recalculate/:leagueId |
| Reports | `/api/reports` | /dashboard · /league-table · /top-scorers · /top-assists · /fixtures · /results · /top-scorer/:id · /league-leader/:id · /calculate-points · /goal-difference |

---

## 8. PL/SQL Integration Map

| Frontend action | API endpoint | Backend model method | Oracle object |
|-----------------|-------------|---------------------|---------------|
| Schedule match | POST /matches/schedule | matchModel.schedule() | PROCEDURE schedule_match |
| Update result | PUT /matches/:id/result | matchModel.updateResult() | PROCEDURE update_match_result |
| Add match event | POST /match-events | matchEventModel.create() | INSERT → triggers fire automatically |
| Register player | POST /players | playerModel.register() | PROCEDURE register_player |
| Transfer player | POST /players/:id/transfer | playerModel.transfer() | PROCEDURE transfer_player |
| Recalculate standings | POST /standings/recalculate/:id | leagueStandingsModel.recalculate() | PROCEDURE update_standings |
| Dashboard | GET /reports/dashboard | reportsModel.getDashboardSummary() | VIEW vw_dashboard_summary |
| League table | GET /reports/league-table | reportsModel.getLeagueTable() | VIEW vw_league_table |
| Top scorers | GET /reports/top-scorers | reportsModel.getTopScorers() | VIEW vw_top_scorers |
| Top assists | GET /reports/top-assists | reportsModel.getTopAssists() | VIEW vw_top_assists |
| Fixtures | GET /reports/fixtures | reportsModel.getUpcomingFixtures() | VIEW vw_fixture_results |
| Results | GET /reports/results | reportsModel.getRecentResults() | VIEW vw_fixture_results |
| Top scorer fn | GET /reports/top-scorer/:id | reportsModel.getTopScorerByLeague() | FUNCTION top_scorer |
| League leader fn | GET /reports/league-leader/:id | reportsModel.getLeagueLeader() | FUNCTION league_leader |
| Calculate points | GET /reports/calculate-points | reportsModel.calculatePoints() | FUNCTION calculate_points |
| Goal difference | GET /reports/goal-difference | reportsModel.goalDifference() | FUNCTION goal_difference |
| Player rating | GET /statistics/players/:id/rating | reportsModel.getPlayerRating() | FUNCTION player_rating |

---

## 9. File Structure

```
premier-league-management-system/
├── package.json              Root scripts (runs both services)
├── README.md
├── backend/
│   ├── config/db.js          Oracle connection pool
│   ├── controllers/          Request handlers (auth, resources, features)
│   ├── middleware/           JWT auth · error handler · Multer upload
│   ├── models/               One model per DB entity + reportsModel
│   ├── routes/               Express routers
│   ├── utils/                Oracle row mapper · response helper
│   ├── uploads/              logos/ · players/ (served as static files)
│   ├── .env.example
│   ├── app.js                Express entry point
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/              axios.js (JWT interceptor) · index.js (all endpoints)
    │   ├── components/
    │   │   ├── layout/       Sidebar · TopBar · Layout
    │   │   └── ui/           StatCard · Modal · Badge · FormField · Toast …
    │   ├── context/          AuthContext (JWT storage)
    │   ├── hooks/            useApi · useMutation
    │   └── pages/            15 pages (Login + 14 authenticated)
    ├── tailwind.config.js    PL brand colours (#37003C · #00FF87)
    ├── vite.config.js        Dev proxy → backend:5000
    └── package.json
```

---

## 10. Troubleshooting

| Problem | Fix |
|---------|-----|
| `ORA-12541: TNS no listener` | Oracle DB is not running. Start it: `lsnrctl start` |
| `ORA-01017: invalid username/password` | Check `DB_USER` and `DB_PASSWORD` in `.env` |
| `Pool not initialized` | Backend failed to connect on startup — check the console error |
| `401 Unauthorized` | JWT expired. Log out and log in again |
| `502 Bad Gateway` on frontend | Backend is not running. Start it first |
| Vite proxy error | Ensure backend is on port 5000 and `vite.config.js` proxy target matches |
| `ORA-20xxx` error in UI | These are raised by stored procedures — the message is shown directly in the UI |
