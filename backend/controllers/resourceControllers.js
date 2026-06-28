const buildController = require('./crudController');
const LeagueModel = require('../models/leagueModel');
const TeamModel = require('../models/teamModel');
const ManagerModel = require('../models/managerModel');
const StadiumModel = require('../models/stadiumModel');
const RefereeModel = require('../models/refereeModel');
const { success, error } = require('../utils/responseHelper');
const { parseOracleError } = require('../utils/oracleHelper');
const path = require('path');

// ── League ────────────────────────────────────────────────────────────────────
const LeagueController = buildController(
  LeagueModel, 'League',
  b => ({ leagueName: b.leagueName, country: b.country, season: b.season, startDate: b.startDate, endDate: b.endDate })
);

// ── Team ──────────────────────────────────────────────────────────────────────
const TeamController = {
  ...buildController(
    TeamModel, 'Team',
    b => ({ leagueId: b.leagueId, teamName: b.teamName, shortName: b.shortName, foundedYear: b.foundedYear, logoPath: b.logoPath })
  ),

  async uploadLogo(req, res, next) {
    try {
      if (!req.file) return error(res, 'No file uploaded.', 400);
      const logoPath = `uploads/logos/${req.file.filename}`;
      await TeamModel.updateLogoPath(req.params.id, logoPath);
      return success(res, { logoPath }, 'Logo uploaded successfully');
    } catch (err) {
      next(err);
    }
  }
};

// ── Manager ───────────────────────────────────────────────────────────────────
const ManagerController = buildController(
  ManagerModel, 'Manager',
  b => ({ teamId: b.teamId, managerName: b.managerName, nationality: b.nationality, age: b.age })
);

// ── Stadium ───────────────────────────────────────────────────────────────────
const StadiumController = buildController(
  StadiumModel, 'Stadium',
  b => ({ teamId: b.teamId, stadiumName: b.stadiumName, capacity: b.capacity, city: b.city })
);

// ── Referee ───────────────────────────────────────────────────────────────────
const RefereeController = buildController(
  RefereeModel, 'Referee',
  b => ({ refereeName: b.refereeName, nationality: b.nationality, experienceYears: b.experienceYears })
);

module.exports = { LeagueController, TeamController, ManagerController, StadiumController, RefereeController };
