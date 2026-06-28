const express = require('express');
const {
  MatchEventController,
  StatisticsController,
  StandingsController,
  ReportsController
} = require('../controllers/featureControllers');
const { authenticate, adminOnly } = require('../middleware/auth');

// ── Match Events ──────────────────────────────────────────────────────────────
const matchEventRouter = express.Router();
matchEventRouter.get('/',                  authenticate, MatchEventController.getAll);
matchEventRouter.get('/match/:matchId',    authenticate, MatchEventController.getByMatch);
matchEventRouter.get('/:id',              authenticate, MatchEventController.getOne);
matchEventRouter.post('/',                authenticate, adminOnly, MatchEventController.create);
matchEventRouter.delete('/:id',           authenticate, adminOnly, MatchEventController.delete);

// ── Statistics ────────────────────────────────────────────────────────────────
const statisticsRouter = express.Router();
statisticsRouter.get('/players',                    authenticate, StatisticsController.getAllPlayerStats);
statisticsRouter.get('/players/:playerId',          authenticate, StatisticsController.getPlayerStats);
statisticsRouter.get('/players/:playerId/rating',   authenticate, StatisticsController.getPlayerRating);
statisticsRouter.get('/teams',                      authenticate, StatisticsController.getAllTeamStats);
statisticsRouter.get('/teams/:teamId',              authenticate, StatisticsController.getTeamStats);

// ── Standings ─────────────────────────────────────────────────────────────────
const standingsRouter = express.Router();
standingsRouter.get('/',                              authenticate, StandingsController.getAll);
standingsRouter.get('/:leagueId',                    authenticate, StandingsController.getByLeague);
standingsRouter.post('/recalculate/:leagueId',       authenticate, adminOnly, StandingsController.recalculate);

// ── Reports (views + functions) ───────────────────────────────────────────────
const reportsRouter = express.Router();
reportsRouter.get('/dashboard',                     authenticate, ReportsController.dashboard);
reportsRouter.get('/league-table',                  authenticate, ReportsController.leagueTable);
reportsRouter.get('/top-scorers',                   authenticate, ReportsController.topScorers);
reportsRouter.get('/top-assists',                   authenticate, ReportsController.topAssists);
reportsRouter.get('/fixtures',                      authenticate, ReportsController.upcomingFixtures);
reportsRouter.get('/results',                       authenticate, ReportsController.recentResults);
reportsRouter.get('/top-scorer/:leagueId',          authenticate, ReportsController.topScorerByLeague);
reportsRouter.get('/league-leader/:leagueId',       authenticate, ReportsController.leagueLeader);
reportsRouter.get('/calculate-points',              authenticate, ReportsController.calculatePoints);
reportsRouter.get('/goal-difference',               authenticate, ReportsController.goalDifference);

module.exports = { matchEventRouter, statisticsRouter, standingsRouter, reportsRouter };
