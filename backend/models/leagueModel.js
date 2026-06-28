const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML } = require('../utils/oracleHelper');

const LeagueModel = {
  async findAll() {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT league_id, league_name, country, season, start_date, end_date
           FROM league
          ORDER BY league_name`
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
        `SELECT league_id, league_name, country, season, start_date, end_date
           FROM league
          WHERE league_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  async create({ leagueName, country, season, startDate, endDate }) {
    const conn = await getConnection();
    try {
      const result = await conn.execute(
        `INSERT INTO league (league_id, league_name, country, season, start_date, end_date)
         VALUES (seq_league.NEXTVAL, :league_name, :country, :season, :start_date, :end_date)
         RETURNING league_id INTO :new_id`,
        {
          league_name: leagueName,
          country,
          season,
          start_date: new Date(startDate),
          end_date: new Date(endDate),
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

  async update(id, { leagueName, country, season, startDate, endDate }) {
    const conn = await getConnection();
    try {
      const rows = await execDML(
        conn,
        `UPDATE league SET
           league_name = :league_name,
           country     = :country,
           season      = :season,
           start_date  = :start_date,
           end_date    = :end_date
         WHERE league_id = :id`,
        {
          league_name: leagueName,
          country,
          season,
          start_date: new Date(startDate),
          end_date: new Date(endDate),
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
      const rows = await execDML(
        conn,
        'DELETE FROM league WHERE league_id = :id',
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

module.exports = LeagueModel;
