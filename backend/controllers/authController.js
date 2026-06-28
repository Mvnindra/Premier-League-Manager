const jwt = require('jsonwebtoken');
const AdminUserModel = require('../models/adminUserModel');
const { success, error } = require('../utils/responseHelper');

const AuthController = {
  async login(req, res, next) {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return error(res, 'Username and password are required.', 400);
      }

      const user = await AdminUserModel.findByUsername(username);
      if (!user) {
        return error(res, 'Invalid username or password.', 401);
      }

      // NOTE: Sample data stores passwords as plain text.
      // In production, replace with: await bcrypt.compare(password, user.adminPassword)
      const isMatch = password === user.adminPassword;
      if (!isMatch) {
        return error(res, 'Invalid username or password.', 401);
      }

      const payload = {
        adminId:  user.adminId,
        username: user.username,
        role:     user.role
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h'
      });

      return success(res, {
        token,
        user: { adminId: user.adminId, username: user.username, role: user.role }
      }, 'Login successful');
    } catch (err) {
      next(err);
    }
  },

  async me(req, res) {
    return success(res, req.user, 'Authenticated user');
  }
};

module.exports = AuthController;
