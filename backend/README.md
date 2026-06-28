# Premier League Management System — Backend API

Node.js / Express REST API connecting to the Oracle database defined in the project SQL files.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| Oracle Database | 19c / 21c / XE |

> **No Oracle Instant Client required.** `oracledb` v6+ runs in **thin mode** by default (pure JavaScript).

---

## Setup

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Copy and fill environment variables
cp .env.example .env
# Edit .env — set DB_USER, DB_PASSWORD, DB_CONNECT_STRING, JWT_SECRET

# 3. Ensure your Oracle DB has the full schema loaded:
#    01_create_tables.sql → 02_sample_data.sql → 03_queries.sql
#    → 04_procedures.sql → 05_functions.sql → 06_triggers.sql

# 4. Start
npm run dev      # development (nodemon)
npm start        # production
```

---

## Environment Variables (.env)

```
DB_USER=your_oracle_user
DB_PASSWORD=your_oracle_password
DB_CONNECT_STRING=localhost:1521/XEPDB1   # or your service name
DB_POOL_MIN=2
DB_POOL_MAX=10
JWT_SECRET=change_this_in_production
JWT_EXPIRES_IN=24h
PORT=5000
```

---

## Project Structure

```
backend/
├── config/         db.js               Oracle pool init
├── controllers/    authController.js   JWT login
│                   crudController.js   CRUD factory
│                   resourceControllers.js  League/Team/Manager/Stadium/Referee
│                   playerController.js     Register, transfer, photo upload
│                   matchController.js      Schedule, result update
│                   featureControllers.js   Events, Stats, Standings, Reports
├── middleware/     auth.js             JWT verify + role guard
│                   errorHandler.js     Central error handler
│                   upload.js           Multer (logos + player photos)
├── models/         *Model.js           One per DB entity
├── routes/         *.js                Route definitions
├── utils/          oracleHelper.js     Row mapping, pagination, error parse
│                   responseHelper.js   Standardised JSON responses
├── uploads/        logos/  players/    Static file storage
└── app.js          Entry point
```

---

## API Reference

All routes (except `/api/auth/login`) require:
```
Authorization: Bearer <JWT token>
```

### Authentication
| Method | Route | Auth | Body |
|--------|-------|------|------|
| POST | /api/auth/login | None | `{ username, password }` |
| GET  | /api/auth/me    | Any  | — |

Sample credentials from seeded data: `admin / admin123` · `viewer / viewer123`

### Leagues
| Method | Route | Role |
|--------|-------|------|
| GET    | /api/leagues         | Any   |
| GET    | /api/leagues/:id     | Any   |
| POST   | /api/leagues         | Admin |
| PUT    | /api/leagues/:id     | Admin |
| DELETE | /api/leagues/:id     | Admin |

### Teams
| Method | Route | Role |
|--------|-------|------|
| GET    | /api/teams            | Any   |
| GET    | /api/teams/:id        | Any   |
| POST   | /api/teams            | Admin |
| PUT    | /api/teams/:id        | Admin |
| DELETE | /api/teams/:id        | Admin |
| POST   | /api/teams/:id/logo   | Admin · multipart/form-data field: `logo` |

### Managers / Stadiums / Referees
Standard CRUD at `/api/managers`, `/api/stadiums`, `/api/referees`.

### Players
| Method | Route | Role | Notes |
|--------|-------|------|-------|
| GET    | /api/players                  | Any   | Query: `teamId`, `position`, `search` |
| GET    | /api/players/:id              | Any   | Includes stats |
| POST   | /api/players                  | Admin | Calls `register_player` procedure |
| PUT    | /api/players/:id              | Admin | Direct UPDATE |
| DELETE | /api/players/:id              | Admin | |
| POST   | /api/players/:id/transfer     | Admin | Calls `transfer_player` procedure · Body: `{ newTeamId, newJerseyNumber }` |
| POST   | /api/players/:id/photo        | Admin | multipart/form-data field: `photo` |

### Matches
| Method | Route | Role | Notes |
|--------|-------|------|-------|
| GET    | /api/matches               | Any   | Query: `status`, `leagueId` |
| GET    | /api/matches/:id           | Any   | |
| POST   | /api/matches/schedule      | Admin | Calls `schedule_match` procedure |
| PUT    | /api/matches/:id/result    | Admin | Calls `update_match_result` + auto-updates standings |
| PUT    | /api/matches/:id/cancel    | Admin | Sets status = Cancelled |

### Match Events
| Method | Route | Role | Notes |
|--------|-------|------|-------|
| GET    | /api/match-events                  | Any   | Query: `matchId` |
| GET    | /api/match-events/match/:matchId   | Any   | |
| GET    | /api/match-events/:id              | Any   | |
| POST   | /api/match-events                  | Admin | Triggers `trg_match_event_validate` + `trg_match_event_update_stats` |
| DELETE | /api/match-events/:id             | Admin | |

### Statistics
| Method | Route | Notes |
|--------|-------|-------|
| GET | /api/statistics/players | All player stats, sorted by goals |
| GET | /api/statistics/players/:playerId | Single player |
| GET | /api/statistics/players/:playerId/rating | Calls `player_rating()` function |
| GET | /api/statistics/teams | All team stats |
| GET | /api/statistics/teams/:teamId | Single team |

### Standings
| Method | Route | Notes |
|--------|-------|-------|
| GET  | /api/standings | Query: `leagueId` |
| GET  | /api/standings/:leagueId | |
| POST | /api/standings/recalculate/:leagueId | Admin · calls `update_standings` |

### Reports (Views + Functions)
| Method | Route | Notes |
|--------|-------|-------|
| GET | /api/reports/dashboard | `vw_dashboard_summary` |
| GET | /api/reports/league-table | `vw_league_table` · Query: `leagueId` |
| GET | /api/reports/top-scorers | `vw_top_scorers` · Query: `limit` |
| GET | /api/reports/top-assists | `vw_top_assists` · Query: `limit` |
| GET | /api/reports/fixtures | `vw_fixture_results` (Scheduled) |
| GET | /api/reports/results | `vw_fixture_results` (Completed) · Query: `limit` |
| GET | /api/reports/top-scorer/:leagueId | `top_scorer()` function |
| GET | /api/reports/league-leader/:leagueId | `league_leader()` function |
| GET | /api/reports/calculate-points | `calculate_points()` · Query: `wins`, `draws` |
| GET | /api/reports/goal-difference | `goal_difference()` · Query: `goalsFor`, `goalsAgainst` |

---

## Response Format

```json
{ "success": true, "message": "...", "data": { } }
{ "success": false, "message": "Oracle error message here" }
```

Oracle application errors (`RAISE_APPLICATION_ERROR`) are automatically parsed and returned as `400 Bad Request` with the human-readable message from the stored procedure.
