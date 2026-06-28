const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML } = require('../utils/oracleHelper');

const MatchEventModel = {
  async findAll({ matchId } = {}) {
    const conn = await getConnection();
    try {
      const where = matchId ? 'WHERE me.match_id = :match_id' : '';
      const binds = matchId ? { match_id: parseInt(matchId) } : {};
      return await execQuery(
        conn,
        `SELECT me.event_id, me.match_id, me.team_id, me.player_id,
                me.assist_player_id, me.event_type, me.event_minute,
                p.player_name,
                ap.player_name AS assist_player_name,
                t.team_name,
                t.logo_url,
                ht.team_name || ' vs ' || at.team_name AS fixture
           FROM match_event me
           JOIN player p ON p.player_id = me.player_id
           LEFT JOIN player ap ON ap.player_id = me.assist_player_id
           JOIN team t ON t.team_id = me.team_id
           JOIN matches m ON m.match_id = me.match_id
           JOIN team ht ON ht.team_id = m.home_team_id
           JOIN team at ON at.team_id = m.away_team_id
          ${where}
          ORDER BY me.match_id, me.event_minute, me.event_id`,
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
        `SELECT me.event_id, me.match_id, me.team_id, me.player_id,
                me.assist_player_id, me.event_type, me.event_minute,
                p.player_name,
                ap.player_name AS assist_player_name,
                t.team_name,
                t.logo_url
           FROM match_event me
           JOIN player p ON p.player_id = me.player_id
           LEFT JOIN player ap ON ap.player_id = me.assist_player_id
           JOIN team t ON t.team_id = me.team_id
          WHERE me.event_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  /**
   * Insert a new match event.
   * Validation and stat updates are handled by the database triggers
   * (trg_match_event_validate + trg_match_event_update_stats).
   */
  async create({ matchId, teamId, playerId, assistPlayerId, eventType, eventMinute }) {
    const conn = await getConnection();
    try {
      const result = await conn.execute(
        `INSERT INTO match_event
           (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
         VALUES
           (seq_match_event.NEXTVAL, :match_id, :team_id, :player_id, :assist_player_id, :event_type, :event_minute)
         RETURNING event_id INTO :new_id`,
        {
          match_id:        parseInt(matchId),
          team_id:         parseInt(teamId),
          player_id:       parseInt(playerId),
          assist_player_id: assistPlayerId ? parseInt(assistPlayerId) : null,
          event_type:      eventType,
          event_minute:    parseInt(eventMinute),
          new_id:          { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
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

  async delete(id) {
    const conn = await getConnection();
    try {
      const rows = await execDML(conn, 'DELETE FROM match_event WHERE event_id = :id', { id: parseInt(id) });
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

module.exports = MatchEventModel;
