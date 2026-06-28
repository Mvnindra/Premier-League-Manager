const oracledb = require('oracledb');

let pool;

async function initPool() {
  try {
    oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
    oracledb.autoCommit = false;
    oracledb.fetchAsString = [];

    pool = await oracledb.createPool({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING,
      poolMin: parseInt(process.env.DB_POOL_MIN) || 2,
      poolMax: parseInt(process.env.DB_POOL_MAX) || 10,
      poolIncrement: parseInt(process.env.DB_POOL_INCREMENT) || 1,
      poolTimeout: 60,
      queueTimeout: 10000
    });

    console.log('Oracle connection pool created successfully.');
    return pool;
  } catch (err) {
    console.error('Failed to create Oracle connection pool:', err.message);
    throw err;
  }
}

async function getConnection() {
  if (!pool) throw new Error('Pool not initialized. Call initPool() first.');
  return pool.getConnection();
}

async function closePool() {
  if (pool) {
    await pool.close(10);
    console.log('Oracle pool closed.');
  }
}

module.exports = { initPool, getConnection, closePool };
