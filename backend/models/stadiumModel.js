const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML } = require('../utils/oracleHelper');

const StadiumModel = {
  async findAll() {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT s.stadium_id, s.team_id, s.stadium_name, s.capacity, s.city,
                t.team_name, t.short_name
           FROM stadium s
           JOIN team t ON t.team_id = s.team_id
          ORDER BY s.capacity DESC`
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
        `SELECT s.stadium_id, s.team_id, s.stadium_name, s.capacity, s.city,
                t.team_name, t.short_name
           FROM stadium s
           JOIN team t ON t.team_id = s.team_id
          WHERE s.stadium_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  async create({ teamId, stadiumName, capacity, city }) {
    const conn = await getConnection();
    try {
      const result = await conn.execute(
        `INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
         VALUES (seq_stadium.NEXTVAL, :team_id, :stadium_name, :capacity, :city)
         RETURNING stadium_id INTO :new_id`,
        {
          team_id: parseInt(teamId),
          stadium_name: stadiumName,
          capacity: parseInt(capacity),
          city,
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

  async update(id, { teamId, stadiumName, capacity, city }) {
    const conn = await getConnection();
    try {
      const rows = await execDML(
        conn,
        `UPDATE stadium SET
           team_id      = :team_id,
           stadium_name = :stadium_name,
           capacity     = :capacity,
           city         = :city
         WHERE stadium_id = :id`,
        {
          team_id: parseInt(teamId),
          stadium_name: stadiumName,
          capacity: parseInt(capacity),
          city,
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

    async delete(id) {
    const conn = await getConnection();

    try {
      id = parseInt(id);

      const matchCount = await execQueryOne(
        conn,
        `SELECT COUNT(*) AS COUNT
         FROM matches
         WHERE stadium_id = :id`,
        { id }
      );

      if (matchCount.COUNT > 0) {
        throw new Error(
          'Cannot delete stadium because matches are associated with it.'
        );
      }

      const rows = await execDML(
        conn,
        `DELETE FROM stadium
         WHERE stadium_id = :id`,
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
  }   // <-- closes delete()

};      // <-- closes StadiumModel

module.exports = StadiumModel;