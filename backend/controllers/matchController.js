const MatchModel = require('../models/matchModel');
const { success, created, error } = require('../utils/responseHelper');
const { parseOracleError } = require('../utils/oracleHelper');

const MatchController = {
  async getAll(req, res, next) {
    try {
      const { status, leagueId } = req.query;
      const data = await MatchModel.findAll({ status, leagueId });
      return success(res, data, 'Matches retrieved');
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const data = await MatchModel.findById(req.params.id);
      if (!data) return error(res, 'Match not found.', 404);
      return success(res, data);
    } catch (err) { next(err); }
  },

  /** Uses the schedule_match stored procedure */
  async schedule(req, res, next) {
    try {
      const { leagueId, homeTeamId, awayTeamId, stadiumId, refereeId, matchDate, matchTime } = req.body;
      if (!leagueId || !homeTeamId || !awayTeamId || !stadiumId || !refereeId || !matchDate || !matchTime) {
        return error(res, 'All match fields are required.', 400);
      }
      const newId = await MatchModel.schedule({ leagueId, homeTeamId, awayTeamId, stadiumId, refereeId, matchDate, matchTime });
      const record = await MatchModel.findById(newId);
      return created(res, record, 'Match scheduled successfully');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  },

  /** Uses the update_match_result stored procedure (also triggers standings update) */
  async updateResult(req, res, next) {
    try {
      const { homeGoals, awayGoals } = req.body;
      if (homeGoals === undefined || awayGoals === undefined) {
        return error(res, 'homeGoals and awayGoals are required.', 400);
      }
      await MatchModel.updateResult(req.params.id, homeGoals, awayGoals);
      const record = await MatchModel.findById(req.params.id);
      return success(res, record, 'Match result updated and standings recalculated');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  },

  async cancel(req, res, next) {
    try {
      const rows = await MatchModel.cancel(req.params.id);
      if (rows === 0) return error(res, 'Match not found or already completed/cancelled.', 404);
      return success(res, null, 'Match cancelled successfully');
    } catch (err) { next(err); }
  }
};

module.exports = MatchController;
