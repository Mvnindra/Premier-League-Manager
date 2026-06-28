const PlayerModel = require('../models/playerModel');
const { success, created, error } = require('../utils/responseHelper');
const { parseOracleError } = require('../utils/oracleHelper');

const PlayerController = {
  async getAll(req, res, next) {
    try {
      const { teamId, position, search } = req.query;
      const data = await PlayerModel.findAll({ teamId, position, search });
      return success(res, data, 'Players retrieved');
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const data = await PlayerModel.findById(req.params.id);
      if (!data) return error(res, 'Player not found.', 404);
      return success(res, data);
    } catch (err) { next(err); }
  },

  /** Uses the register_player stored procedure */
  async register(req, res, next) {
    try {
      const { teamId, playerName, jerseyNumber, position, nationality, age, heightCm, marketValue, photoPath } = req.body;
      const newId = await PlayerModel.register({
        teamId, playerName, jerseyNumber, position, nationality, age, heightCm, marketValue, photoPath
      });
      const record = await PlayerModel.findById(newId);
      return created(res, record, 'Player registered successfully');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { teamId, playerName, jerseyNumber, position, nationality, age, heightCm, marketValue, photoPath } = req.body;
      const rows = await PlayerModel.update(req.params.id, {
        teamId, playerName, jerseyNumber, position, nationality, age, heightCm, marketValue, photoPath
      });
      if (rows === 0) return error(res, 'Player not found.', 404);
      const record = await PlayerModel.findById(req.params.id);
      return success(res, record, 'Player updated successfully');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  },

  async uploadPhoto(req, res, next) {
    try {
      if (!req.file) return error(res, 'No file uploaded.', 400);
      const photoPath = `uploads/players/${req.file.filename}`;
      await PlayerModel.updatePhotoPath(req.params.id, photoPath);
      return success(res, { photoPath }, 'Photo uploaded successfully');
    } catch (err) { next(err); }
  },

  /** Uses the transfer_player stored procedure */
  async transfer(req, res, next) {
    try {
      const { newTeamId, newJerseyNumber } = req.body;
      if (!newTeamId || !newJerseyNumber) {
        return error(res, 'newTeamId and newJerseyNumber are required.', 400);
      }
      await PlayerModel.transfer(req.params.id, newTeamId, newJerseyNumber);
      const record = await PlayerModel.findById(req.params.id);
      return success(res, record, 'Player transferred successfully');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  },

  async delete(req, res, next) {
    try {
      const rows = await PlayerModel.delete(req.params.id);
      if (rows === 0) return error(res, 'Player not found.', 404);
      return success(res, null, 'Player deleted successfully');
    } catch (err) {
      if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
        return error(res, parseOracleError(err), 400);
      }
      next(err);
    }
  }
};

module.exports = PlayerController;
