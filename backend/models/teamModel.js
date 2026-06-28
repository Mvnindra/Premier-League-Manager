const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML } = require('../utils/oracleHelper');
console.log("******** USING UPDATED TEAMMODEL ********");

const TeamModel = {
  async findAll({ leagueId } = {}) {
  const conn = await getConnection();
  try {
    const where = leagueId ? 'WHERE t.league_id = :league_id' : '';
    const binds = leagueId ? { league_id: parseInt(leagueId) } : {};

    return await execQuery(
      conn,
      `SELECT
          t.team_id,
          t.league_id,
          t.team_name,
          t.short_name,
          t.founded_year,
          t.logo_url,
          l.league_name,
          m.manager_name,
          s.stadium_name
       FROM team t
       JOIN league l
         ON l.league_id = t.league_id
       LEFT JOIN manager m
         ON m.team_id = t.team_id
       LEFT JOIN stadium s
         ON s.team_id = t.team_id
       ${where}
       ORDER BY t.team_name`,
      binds
    );
  } finally {
    await conn.close();
  }
},

  async findById(id) {
    const conn = await getConnection();
    try {
      return await execQueryOne(
        conn,
        `SELECT t.team_id, t.league_id, t.team_name, t.short_name,
                t.founded_year, t.logo_url,
                l.league_name, l.season,
                m.manager_name, m.nationality AS manager_nationality, m.age AS manager_age,
                s.stadium_name, s.capacity, s.city,
                ts.played, ts.wins, ts.draws, ts.losses,
                ts.goals_for, ts.goals_against, ts.goal_difference, ts.points
           FROM team t
           JOIN league l ON l.league_id = t.league_id
           LEFT JOIN manager m ON m.team_id = t.team_id
           LEFT JOIN stadium s ON s.team_id = t.team_id
           LEFT JOIN team_statistics ts ON ts.team_id = t.team_id
          WHERE t.team_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  async create({ leagueId, teamName, shortName, foundedYear, logoPath }) {
    const conn = await getConnection();
    try {
      const result = await conn.execute(
        `INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_url)
         VALUES (seq_team.NEXTVAL, :league_id, :team_name, :short_name, :founded_year, :logo_url)
         RETURNING team_id INTO :new_id`,
        {
          league_id: parseInt(leagueId),
          team_name: teamName,
          short_name: shortName,
          founded_year: foundedYear ? parseInt(foundedYear) : null,
          logo_url: logoPath || null,
          new_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
        }
      );
      await conn.commit();
      return result.outBinds.new_id[0];
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  },

  async update(id, { leagueId, teamName, shortName, foundedYear, logoPath }) {
    const conn = await getConnection();
    try {
      const rows = await execDML(
        conn,
        `UPDATE team SET
           league_id    = :league_id,
           team_name    = :team_name,
           short_name   = :short_name,
           founded_year = :founded_year,
           logo_url    = :logo_url
         WHERE team_id = :id`,
        {
          league_id: parseInt(leagueId),
          team_name: teamName,
          short_name: shortName,
          founded_year: foundedYear ? parseInt(foundedYear) : null,
          logo_url: logoPath || null,
          id: parseInt(id)
        }
      );
      await conn.commit();
      return rows;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  },

  async updateLogoPath(id, logoPath) {
    const conn = await getConnection();
    try {
      await execDML(conn, 'UPDATE team SET logo_url = :logo_url WHERE team_id = :id', {
        logo_url: logoPath,
        id: parseInt(id)
      });
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  },

  async delete(id) {
    const conn = await getConnection();
    try {
      const rows = await execDML(conn, 'DELETE FROM team WHERE team_id = :id', { id: parseInt(id) });
      await conn.commit();
      return rows;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  }
};

module.exports = TeamModel;
