const { success, created, error } = require('../utils/responseHelper');
const { parseOracleError } = require('../utils/oracleHelper');

/**
 * Build a standard CRUD controller from a model object.
 * The model must implement: findAll, findById, create, update, delete.
 *
 * @param {object} Model
 * @param {string} resourceName  e.g. 'League'
 * @param {function} mapBody    Maps req.body to model input shape
 */
function buildController(Model, resourceName, mapBody) {
  return {
    async getAll(req, res, next) {
      try {
        const data = await Model.findAll(req.query);
        return success(res, data, `${resourceName}s retrieved`);
      } catch (err) {
        next(err);
      }
    },

    async getOne(req, res, next) {
      try {
        const data = await Model.findById(req.params.id);
        if (!data) return error(res, `${resourceName} not found.`, 404);
        return success(res, data);
      } catch (err) {
        next(err);
      }
    },

    async create(req, res, next) {
      try {
        const input = mapBody(req.body);
        const newId = await Model.create(input);
        const record = await Model.findById(newId);
        return created(res, record, `${resourceName} created successfully`);
      } catch (err) {
        if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
          return error(res, parseOracleError(err), 400);
        }
        next(err);
      }
    },

    async update(req, res, next) {
      try {
        const input = mapBody(req.body);
        const rows = await Model.update(req.params.id, input);
        if (rows === 0) return error(res, `${resourceName} not found.`, 404);
        const record = await Model.findById(req.params.id);
        return success(res, record, `${resourceName} updated successfully`);
      } catch (err) {
        if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
          return error(res, parseOracleError(err), 400);
        }
        next(err);
      }
    },

    async delete(req, res, next) {
      try {
        const rows = await Model.delete(req.params.id);
        if (rows === 0) return error(res, `${resourceName} not found.`, 404);
        return success(res, null, `${resourceName} deleted successfully`);
      } catch (err) {
        if (err.errorNum !== undefined || (err.message && err.message.startsWith('ORA-'))) {
          return error(res, parseOracleError(err), 400);
        }
        next(err);
      }
    }
  };
}

module.exports = buildController;
