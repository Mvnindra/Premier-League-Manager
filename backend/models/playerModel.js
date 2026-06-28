const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML, execProcedure } = require('../utils/oracleHelper');

const PlayerModel = {
  async findAll({ teamId, position, search } = {}) {
    const conn = await getConnection();
    try {
      const conditions = [];
      const binds = {};

      if (teamId) { conditions.push('p.team_id = :team_id'); binds.team_id = parseInt(teamId); }
      if (position) { conditions.push('p.position = :position'); binds.position = position; }
      if (search) {
        conditions.push('UPPER(p.player_name) LIKE UPPER(:search)');
        binds.search = `%${search}%`;
      }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      return await execQuery(
        conn,
        `SELECT p.player_id, p.team_id, p.player_name, p.jersey_number, p.position,
                p.nationality, p.age, p.height_cm, p.market_value, p.photo_path,
                t.team_name, t.short_name
           FROM player p
           JOIN team t ON t.team_id = p.team_id
          ${where}
          ORDER BY t.team_name, p.jersey_number`,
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
        `SELECT p.player_id, p.team_id, p.player_name, p.jersey_number, p.position,
                p.nationality, p.age, p.height_cm, p.market_value, p.photo_path,
                t.team_name, t.short_name,
                ps.matches_played, ps.goals, ps.assists,
                ps.yellow_cards, ps.red_cards, ps.minutes_played
           FROM player p
           JOIN team t ON t.team_id = p.team_id
           LEFT JOIN player_statistics ps ON ps.player_id = p.player_id
          WHERE p.player_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  /**
   * Register a new player using the existing stored procedure.
   * Returns the new player_id.
   */
  async register({ teamId, playerName, jerseyNumber, position, nationality, age, heightCm, marketValue, photoPath }) {
    const conn = await getConnection();
    try {
      const outBinds = await execProcedure(
        conn,
        `BEGIN
           register_player(
             :p_team_id, :p_player_name, :p_jersey_number, :p_position,
             :p_nationality, :p_age, :p_height_cm, :p_market_value,
             :p_photo_path, :p_new_player_id
           );
         END;`,
        {
          p_team_id:       { val: parseInt(teamId),           dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_player_name:   { val: playerName,                 dir: oracledb.BIND_IN, type: oracledb.STRING, maxSize: 100 },
          p_jersey_number: { val: parseInt(jerseyNumber),     dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_position:      { val: position,                   dir: oracledb.BIND_IN, type: oracledb.STRING, maxSize: 30 },
          p_nationality:   { val: nationality,                dir: oracledb.BIND_IN, type: oracledb.STRING, maxSize: 50 },
          p_age:           { val: age ? parseInt(age) : null, dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_height_cm:     { val: heightCm ? parseFloat(heightCm) : null, dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_market_value:  { val: marketValue ? parseFloat(marketValue) : 0, dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_photo_path:    { val: photoPath || null,          dir: oracledb.BIND_IN, type: oracledb.STRING, maxSize: 255 },
          p_new_player_id: { dir: oracledb.BIND_OUT,          type: oracledb.NUMBER }
        }
      );
      await conn.commit();
      return outBinds.p_new_player_id;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  },

  async update(id, { teamId, playerName, jerseyNumber, position, nationality, age, heightCm, marketValue, photoPath }) {
    const conn = await getConnection();
    try {
      const rows = await execDML(
        conn,
        `UPDATE player SET
           team_id        = :team_id,
           player_name    = :player_name,
           jersey_number  = :jersey_number,
           position       = :position,
           nationality    = :nationality,
           age            = :age,
           height_cm      = :height_cm,
           market_value   = :market_value,
           photo_path     = :photo_path
         WHERE player_id = :id`,
        {
          team_id: parseInt(teamId),
          player_name: playerName,
          jersey_number: parseInt(jerseyNumber),
          position,
          nationality,
          age: age ? parseInt(age) : null,
          height_cm: heightCm ? parseFloat(heightCm) : null,
          market_value: marketValue ? parseFloat(marketValue) : 0,
          photo_path: photoPath || null,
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

  async updatePhotoPath(id, photoPath) {
    const conn = await getConnection();
    try {
      await execDML(conn, 'UPDATE player SET photo_path = :photo_path WHERE player_id = :id', {
        photo_path: photoPath,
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

  /**
   * Transfer a player using the existing stored procedure.
   */
  async transfer(playerId, newTeamId, newJerseyNumber) {
    const conn = await getConnection();
    try {
      await execProcedure(
        conn,
        `BEGIN
           transfer_player(:p_player_id, :p_new_team_id, :p_new_jersey_number);
         END;`,
        {
          p_player_id:         { val: parseInt(playerId),       dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_new_team_id:       { val: parseInt(newTeamId),      dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_new_jersey_number: { val: parseInt(newJerseyNumber),dir: oracledb.BIND_IN, type: oracledb.NUMBER }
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

  async delete(id) {
    const conn = await getConnection();

    try {
      id = parseInt(id);

      // Check if the player has any match history
      const history = await execQueryOne(
        conn,
        `SELECT COUNT(*) AS COUNT
           FROM match_event
          WHERE player_id = :id
             OR assist_player_id = :id`,
        { id }
      );

      if (history.COUNT > 0) {
        throw new Error(
          'Cannot delete player because they have match history.'
        );
      }

      // Delete statistics first
      await execDML(
        conn,
        `DELETE FROM player_statistics
         WHERE player_id = :id`,
        { id }
      );

      // Delete player
      const rows = await execDML(
        conn,
        `DELETE FROM player
         WHERE player_id = :id`,
        { id }
      );

      await conn.commit();
      return rows;

    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      await conn.close();
    }
  }   // <-- closes the delete() method

};    // <-- closes the PlayerModel object

module.exports = PlayerModel;

