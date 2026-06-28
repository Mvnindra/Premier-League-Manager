const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execDML } = require('../utils/oracleHelper');

const ManagerModel = {
  async findAll() {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT m.manager_id, m.team_id, m.manager_name, m.nationality, m.age,
                t.team_name, t.short_name
           FROM manager m
           JOIN team t ON t.team_id = m.team_id
          ORDER BY m.manager_name`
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
        `SELECT m.manager_id, m.team_id, m.manager_name, m.nationality, m.age,
                t.team_name, t.short_name
           FROM manager m
           JOIN team t ON t.team_id = m.team_id
          WHERE m.manager_id = :id`,
        { id: parseInt(id) }
      );
    } finally {
      await conn.close();
    }
  },

  async findByTeam(teamId) {
    const conn = await getConnection();
    try {
      return await execQueryOne(
        conn,
        `SELECT manager_id, team_id, manager_name, nationality, age
           FROM manager WHERE team_id = :team_id`,
        { team_id: parseInt(teamId) }
      );
    } finally {
      await conn.close();
    }
  },

  async create({ teamId, managerName, nationality, age }) {
    const conn = await getConnection();
    try {
      const result = await conn.execute(
        `INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
         VALUES (seq_manager.NEXTVAL, :team_id, :manager_name, :nationality, :age)
         RETURNING manager_id INTO :new_id`,
        {
          team_id: parseInt(teamId),
          manager_name: managerName,
          nationality,
          age: age ? parseInt(age) : null,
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

  async update(id, { teamId, managerName, nationality, age }) {
    const conn = await getConnection();
    try {
      const rows = await execDML(
        conn,
        `UPDATE manager SET
           team_id      = :team_id,
           manager_name = :manager_name,
           nationality  = :nationality,
           age          = :age
         WHERE manager_id = :id`,
        {
          team_id: parseInt(teamId),
          manager_name: managerName,
          nationality,
          age: age ? parseInt(age) : null,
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
      const rows = await execDML(conn, 'DELETE FROM manager WHERE manager_id = :id', { id: parseInt(id) });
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

module.exports = ManagerModel;
