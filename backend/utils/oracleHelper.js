const oracledb = require('oracledb');

/**
 * Convert an Oracle result row (uppercase keys) to a camelCase JS object.
 * Dates are serialized to ISO strings.
 */
function mapRow(row) {
  if (!row) return null;
  const out = {};
  for (const [key, val] of Object.entries(row)) {
    const camel = key.toLowerCase().replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    out[camel] = val instanceof Date ? val.toISOString().split('T')[0] : val;
  }
  return out;
}

/** Map an array of Oracle result rows. */
function mapRows(rows) {
  return Array.isArray(rows) ? rows.map(mapRow) : [];
}

/**
 * Parse Oracle application errors raised by RAISE_APPLICATION_ERROR.
 * Returns a clean message string.
 */
function parseOracleError(err) {
  if (!err) return 'Unknown database error';
  const msg = err.message || '';
  // Unwrap ORA-20xxx custom errors: "ORA-20001: Some message\nORA-06512:..."
  const custom = msg.match(/ORA-2\d{4}:\s*([^\n]+)/);
  if (custom) return custom[1].trim();
  // Generic Oracle constraint errors
  if (msg.includes('ORA-00001')) return 'A record with this value already exists (unique constraint violated).';
  if (msg.includes('ORA-02291')) return 'Referenced record does not exist (foreign key constraint violated).';
  if (msg.includes('ORA-02292')) return 'Cannot delete — other records reference this entry.';
  if (msg.includes('ORA-02290')) return 'Value violates a check constraint.';
  return msg.split('\n')[0];
}

/**
 * Build Oracle OFFSET/FETCH pagination clause.
 * Returns { clause, binds } to append to a query.
 */
function paginationClause(page = 1, limit = 20) {
  const safeLimit = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
  const safePage = Math.max(parseInt(page) || 1, 1);
  const offset = (safePage - 1) * safeLimit;
  return {
    clause: 'OFFSET :pg_offset ROWS FETCH NEXT :pg_limit ROWS ONLY',
    binds: { pg_offset: offset, pg_limit: safeLimit },
    meta: { page: safePage, limit: safeLimit }
  };
}

/** Execute a query and return mapped rows + optional total count. */
async function execQuery(connection, sql, binds = {}, options = {}) {
  const result = await connection.execute(sql, binds, {
    outFormat: oracledb.OUT_FORMAT_OBJECT,
    ...options
  });
  return mapRows(result.rows);
}

/** Execute a query and return exactly one mapped row, or null. */
async function execQueryOne(connection, sql, binds = {}) {
  const result = await connection.execute(sql, binds, {
    outFormat: oracledb.OUT_FORMAT_OBJECT
  });
  return result.rows && result.rows.length > 0 ? mapRow(result.rows[0]) : null;
}

/** Execute a DML statement (INSERT/UPDATE/DELETE). Returns rowsAffected. */
async function execDML(connection, sql, binds = {}) {
  const result = await connection.execute(sql, binds);
  return result.rowsAffected || 0;
}

/** Call a stored procedure. Returns outBinds. */
async function execProcedure(connection, sql, binds = {}) {
  const result = await connection.execute(sql, binds);
  return result.outBinds || {};
}

/** Call a PL/SQL function and return its scalar result. */
async function execFunction(connection, sql, binds = {}) {
  const result = await connection.execute(sql, binds);
  return result.outBinds;
}

module.exports = {
  mapRow,
  mapRows,
  parseOracleError,
  paginationClause,
  execQuery,
  execQueryOne,
  execDML,
  execProcedure,
  execFunction
};
