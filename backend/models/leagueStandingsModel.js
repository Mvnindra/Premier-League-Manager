const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execProcedure } = require('../utils/oracleHelper');

const LeagueStandingsModel = {
  async findAll({ leagueId } = {}) {
    const conn = await getConnection();
    try {
      const where = leagueId ? 'WHERE ls.league_id = :league_id' : '';
      const binds = leagueId ? { league_id: parseInt(leagueId) } : {};
      return await execQuery(
        conn,
        `SELECT ls.standing_id, ls.league_id, ls.team_id, ls.position,
                ls.played, ls.wins, ls.draws, ls.losses,
                ls.goals_for, ls.goals_against, ls.goal_difference, ls.points,
                t.team_name,
                t.short_name,
                t.logo_url,
                l.league_name, l.season
           FROM league_standings ls
           JOIN team t ON t.team_id = ls.team_id
           JOIN league l ON l.league_id = ls.league_id
          ${where}
          ORDER BY ls.position`,
        binds
      );
    } finally {
      await conn.close();
    }
  },

  /**
   * Trigger full standings recalculation using the existing procedure.
   */
  async recalculate(leagueId) {
    const conn = await getConnection();
    try {
      await execProcedure(
        conn,
        `BEGIN update_standings(:p_league_id); END;`,
        { p_league_id: { val: parseInt(leagueId), dir: oracledb.BIND_IN, type: oracledb.NUMBER } }
      );
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  }
};

module.exports = LeagueStandingsModel;
