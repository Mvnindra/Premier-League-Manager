const { getConnection } = require('../config/db');
const { execQueryOne } = require('../utils/oracleHelper');

const AdminUserModel = {
  async findByUsername(username) {
    const conn = await getConnection();
    try {
      return await execQueryOne(
        conn,
        `SELECT admin_id, username, admin_password, role
           FROM admin_user
          WHERE username = :username`,
        { username }
      );
    } finally {
      await conn.close();
    }
  },

  async findById(adminId) {
    const conn = await getConnection();
    try {
      return await execQueryOne(
        conn,
        `SELECT admin_id, username, role
           FROM admin_user
          WHERE admin_id = :admin_id`,
        { admin_id: adminId }
      );
    } finally {
      await conn.close();
    }
  }
};

module.exports = AdminUserModel;
