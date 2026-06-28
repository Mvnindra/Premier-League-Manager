const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML, execProcedure } = require('../utils/oracleHelper');

const MatchModel = {
  async findAll({ status, leagueId } = {}) {
    const conn = await getConnection();
    try {
      const conditions = [];
      const binds = {};
      if (status)   { conditions.push("m.status = :status"); binds.status = status; }
      if (leagueId) { conditions.push("m.league_id = :league_id"); binds.league_id = parseInt(leagueId); }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

      return await execQuery(
        conn,
        `SELECT m.match_id, m.league_id, m.home_team_id, m.away_team_id,
                m.stadium_id, m.referee_id,
                m.match_date, m.match_time, m.home_goals, m.away_goals, m.status,
                ht.team_name AS home_team_name,
                ht.short_name AS home_short_name,
                ht.logo_url AS home_logo_url,

                at.team_name AS away_team_name,
                at.short_name AS away_short_name,
                at.logo_url AS away_logo_url,
                s.stadium_name, s.city,
                r.referee_name
           FROM matches m
           JOIN team ht ON ht.team_id = m.home_team_id
           JOIN team at ON at.team_id = m.away_team_id
           JOIN stadium s ON s.stadium_id = m.stadium_id
           JOIN referee r ON r.referee_id = m.referee_id
          ${where}
          ORDER BY m.match_date DESC, m.match_id DESC`,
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
        `SELECT m.match_id, m.league_id, m.home_team_id, m.away_team_id,
                m.stadium_id, m.referee_id,
                m.match_date, m.match_time, m.home_goals, m.away_goals, m.status,
                ht.team_name AS home_team_name,
ht.short_name AS home_short_name,
ht.logo_url AS home_logo_url,

at.team_name AS away_team_name,
at.short_name AS away_short_name,
at.logo_url AS away_logo_url,
                s.stadium_name, s.city,
                r.referee_name
           FROM matches m
           JOIN team ht ON ht.team_id = m.home_team_id
           JOIN team at ON at.team_id = m.away_team_id
           JOIN stadium s ON s.stadium_id = m.stadium_id
           JOIN referee r ON r.referee_id = m.referee_id
          WHERE m.match_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  /**
   * Schedule a match using the existing stored procedure.
   * Returns the new match_id.
   */
  async schedule({ leagueId, homeTeamId, awayTeamId, stadiumId, refereeId, matchDate, matchTime }) {
    const conn = await getConnection();
    try {
      const outBinds = await execProcedure(
        conn,
        `BEGIN
           schedule_match(
             :p_league_id, :p_home_team_id, :p_away_team_id,
             :p_stadium_id, :p_referee_id, :p_match_date, :p_match_time,
             :p_new_match_id
           );
         END;`,
        {
          p_league_id:     { val: parseInt(leagueId),    dir: oracledb.BIND_IN,  type: oracledb.NUMBER },
          p_home_team_id:  { val: parseInt(homeTeamId),  dir: oracledb.BIND_IN,  type: oracledb.NUMBER },
          p_away_team_id:  { val: parseInt(awayTeamId),  dir: oracledb.BIND_IN,  type: oracledb.NUMBER },
          p_stadium_id:    { val: parseInt(stadiumId),   dir: oracledb.BIND_IN,  type: oracledb.NUMBER },
          p_referee_id:    { val: parseInt(refereeId),   dir: oracledb.BIND_IN,  type: oracledb.NUMBER },
          p_match_date:    { val: new Date(matchDate),   dir: oracledb.BIND_IN,  type: oracledb.DATE   },
          p_match_time:    { val: matchTime,             dir: oracledb.BIND_IN,  type: oracledb.STRING, maxSize: 10 },
          p_new_match_id:  { dir: oracledb.BIND_OUT,     type: oracledb.NUMBER }
        }
      );
      await conn.commit();
      return outBinds.p_new_match_id;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  },

  /**
   * Update match result using the existing stored procedure.
   * Also triggers standings recalculation internally.
   */
  async updateResult(matchId, homeGoals, awayGoals) {
    const conn = await getConnection();
    try {
      await execProcedure(
        conn,
        `BEGIN update_match_result(:p_match_id, :p_home_goals, :p_away_goals); END;`,
        {
          p_match_id:   { val: parseInt(matchId),   dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_home_goals: { val: parseInt(homeGoals), dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_away_goals: { val: parseInt(awayGoals), dir: oracledb.BIND_IN, type: oracledb.NUMBER }
        }
      );
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  },

  async cancel(id) {
    const conn = await getConnection();
    try {
      const rows = await execDML(
        conn,
        `UPDATE matches SET status = 'Cancelled' WHERE match_id = :id AND status = 'Scheduled'`,
        { id: parseInt(id) }
      );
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

module.exports = MatchModel;
