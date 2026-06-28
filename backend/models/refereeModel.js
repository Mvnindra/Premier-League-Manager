const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML } = require('../utils/oracleHelper');

const RefereeModel = {
  async findAll() {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT referee_id, referee_name, nationality, experience_years
           FROM referee
          ORDER BY experience_years DESC, referee_name`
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
        `SELECT referee_id, referee_name, nationality, experience_years
           FROM referee WHERE referee_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  async create({ refereeName, nationality, experienceYears }) {
    const conn = await getConnection();
    try {
      const result = await conn.execute(
        `INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
         VALUES (seq_referee.NEXTVAL, :referee_name, :nationality, :experience_years)
         RETURNING referee_id INTO :new_id`,
        {
          referee_name: refereeName,
          nationality,
          experience_years: experienceYears ? parseInt(experienceYears) : 0,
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

  async update(id, { refereeName, nationality, experienceYears }) {
    const conn = await getConnection();
    try {
      const rows = await execDML(
        conn,
        `UPDATE referee SET
           referee_name     = :referee_name,
           nationality      = :nationality,
           experience_years = :experience_years
         WHERE referee_id = :id`,
        {
          referee_name: refereeName,
          nationality,
          experience_years: experienceYears ? parseInt(experienceYears) : 0,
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
      const rows = await execDML(conn, 'DELETE FROM referee WHERE referee_id = :id', { id: parseInt(id) });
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

module.exports = RefereeModel;
