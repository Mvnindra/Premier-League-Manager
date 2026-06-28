const MatchEventModel = require('../models/matchEventModel');
const { PlayerStatisticsModel, TeamStatisticsModel } = require('../models/statisticsModel');
const LeagueStandingsModel = require('../models/leagueStandingsModel');
const ReportsModel = require('../models/reportsModel');
const { success, created, error } = require('../utils/responseHelper');
const { parseOracleError } = require('../utils/oracleHelper');

// ── Match Events ──────────────────────────────────────────────────────────────
const MatchEventController = {
  async getAll(req, res, next) {
    try {
      const data = await MatchEventModel.findAll({ matchId: req.query.matchId });
      return success(res, data, 'Match events retrieved');
    } catch (err) { next(err); }
  },

  async getByMatch(req, res, next) {
    try {
      const data = await MatchEventModel.findAll({ matchId: req.params.matchId });
      return success(res, data);
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const data = await MatchEventModel.findById(req.params.id);
      if (!data) return error(res, 'Event not found.', 404);
      return success(res, data);
    } catch (err) { next(err); }
  },

  /** trg_match_event_validate and trg_match_event_update_stats fire automatically */
  async create(req, res, next) {
    try {
      const { matchId, teamId, playerId, assistPlayerId, eventType, eventMinute } = req.body;
      if (!matchId || !teamId || !playerId || !eventType || !eventMinute) {
        return error(res, 'matchId, teamId, playerId, eventType, and eventMinute are required.', 400);
      }
      const newId = await MatchEventModel.create({ matchId, teamId, playerId, assistPlayerId, eventType, eventMinute });
      const record = await MatchEventModel.findById(newId);
      return created(res, record, 'Event recorded successfully');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const rows = await MatchEventModel.delete(req.params.id);
      if (rows === 0) return error(res, 'Event not found.', 404);
      return success(res, null, 'Event deleted successfully');
    } catch (err) { next(err); }
  }
};

// ── Statistics ────────────────────────────────────────────────────────────────
const StatisticsController = {
  async getAllPlayerStats(req, res, next) {
    try {
      const data = await PlayerStatisticsModel.findAll();
      return success(res, data, 'Player statistics retrieved');
    } catch (err) { next(err); }
  },

  async getPlayerStats(req, res, next) {
    try {
      const data = await PlayerStatisticsModel.findByPlayer(req.params.playerId);
      if (!data) return error(res, 'Player statistics not found.', 404);
      return success(res, data);
    } catch (err) { next(err); }
  },

  async getAllTeamStats(req, res, next) {
    try {
      const data = await TeamStatisticsModel.findAll();
      return success(res, data, 'Team statistics retrieved');
    } catch (err) { next(err); }
  },

  async getTeamStats(req, res, next) {
    try {
      const data = await TeamStatisticsModel.findByTeam(req.params.teamId);
      if (!data) return error(res, 'Team statistics not found.', 404);
      return success(res, data);
    } catch (err) { next(err); }
  },

  async getPlayerRating(req, res, next) {
    try {
      const rating = await ReportsModel.getPlayerRating(req.params.playerId);
      return success(res, { playerId: parseInt(req.params.playerId), rating }, 'Player rating calculated');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  }
};

// ── League Standings ──────────────────────────────────────────────────────────
const StandingsController = {
  async getAll(req, res, next) {
    try {
      const data = await LeagueStandingsModel.findAll({ leagueId: req.query.leagueId });
      return success(res, data, 'Standings retrieved');
    } catch (err) { next(err); }
  },

  async getByLeague(req, res, next) {
    try {
      const data = await LeagueStandingsModel.findAll({ leagueId: req.params.leagueId });
      return success(res, data);
    } catch (err) { next(err); }
  },

  /** Manually trigger update_standings procedure */
  async recalculate(req, res, next) {
    try {
      await LeagueStandingsModel.recalculate(req.params.leagueId);
      const data = await LeagueStandingsModel.findAll({ leagueId: req.params.leagueId });
      return success(res, data, 'Standings recalculated successfully');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  }
};

// ── Reports ───────────────────────────────────────────────────────────────────
const ReportsController = {
  async dashboard(req, res, next) {
    try {
      const data = await ReportsModel.getDashboardSummary();
      return success(res, data, 'Dashboard summary');
    } catch (err) { next(err); }
  },

  async leagueTable(req, res, next) {
    try {
      const data = await ReportsModel.getLeagueTable({ leagueId: req.query.leagueId });
      return success(res, data, 'League table');
    } catch (err) { next(err); }
  },

  async topScorers(req, res, next) {
    try {
      const data = await ReportsModel.getTopScorers(req.query.limit || 10);
      return success(res, data, 'Top scorers');
    } catch (err) { next(err); }
  },

  async topAssists(req, res, next) {
    try {
      const data = await ReportsModel.getTopAssists(req.query.limit || 10);
      return success(res, data, 'Top assists');
    } catch (err) { next(err); }
  },

  async upcomingFixtures(req, res, next) {
    try {
      const data = await ReportsModel.getUpcomingFixtures();
      return success(res, data, 'Upcoming fixtures');
    } catch (err) { next(err); }
  },

  async recentResults(req, res, next) {
    try {
      const data = await ReportsModel.getRecentResults(req.query.limit || 20);
      return success(res, data, 'Recent results');
    } catch (err) { next(err); }
  },

  async topScorerByLeague(req, res, next) {
    try {
      const result = await ReportsModel.getTopScorerByLeague(req.params.leagueId);
      return success(res, { topScorer: result });
    } catch (err) { next(err); }
  },

  async leagueLeader(req, res, next) {
    try {
      const result = await ReportsModel.getLeagueLeader(req.params.leagueId);
      return success(res, { leagueLeader: result });
    } catch (err) { next(err); }
  },

  async calculatePoints(req, res, next) {
    try {
      const { wins, draws } = req.query;
      if (wins === undefined || draws === undefined) return error(res, 'wins and draws are required.', 400);
      const points = await ReportsModel.calculatePoints(wins, draws);
      return success(res, { wins: parseInt(wins), draws: parseInt(draws), points });
    } catch (err) { next(err); }
  },

  async goalDifference(req, res, next) {
    try {
      const { goalsFor, goalsAgainst } = req.query;
      if (goalsFor === undefined || goalsAgainst === undefined) return error(res, 'goalsFor and goalsAgainst are required.', 400);
      const gd = await ReportsModel.goalDifference(goalsFor, goalsAgainst);
      return success(res, { goalsFor: parseInt(goalsFor), goalsAgainst: parseInt(goalsAgainst), goalDifference: gd });
    } catch (err) { next(err); }
  }
};

module.exports = { MatchEventController, StatisticsController, StandingsController, ReportsController };
