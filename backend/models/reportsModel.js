const oracledb = require('oracledb');
const { getConnection } = require('../config/db');
const { execQuery, execQueryOne, execFunction } = require('../utils/oracleHelper');

const ReportsModel = {
  /** vw_dashboard_summary */
  async getDashboardSummary() {
    const conn = await getConnection();
    try {
      return await execQueryOne(conn, 'SELECT * FROM vw_dashboard_summary');
    } finally {
      await conn.close();
    }
  },

  /** vw_league_table */
  async getLeagueTable({ leagueId } = {}) {
    const conn = await getConnection();
    try {
      const where = leagueId ? 'WHERE team_id IN (SELECT team_id FROM team WHERE league_id = :league_id)' : '';
      const binds = leagueId ? { league_id: parseInt(leagueId) } : {};
      return await execQuery(
        conn,
        `SELECT * FROM vw_league_table ${where} ORDER BY league_position`,
        binds
      );
    } finally {
      await conn.close();
    }
  },

  /** vw_top_scorers */
  async getTopScorers(limit = 10) {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT * FROM vw_top_scorers WHERE scorer_rank <= :lim ORDER BY scorer_rank`,
        { lim: parseInt(limit) }
      );
    } finally {
      await conn.close();
    }
  },

  /** vw_top_assists */
  async getTopAssists(limit = 10) {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT * FROM vw_top_assists WHERE assist_rank <= :lim ORDER BY assist_rank`,
        { lim: parseInt(limit) }
      );
    } finally {
      await conn.close();
    }
  },

  /** vw_fixture_results — scheduled */
  async getUpcomingFixtures() {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT * FROM vw_fixture_results WHERE status = 'Scheduled' ORDER BY match_date, match_time`
      );
    } finally {
      await conn.close();
    }
  },

  /** vw_fixture_results — completed */
  async getRecentResults(limit = 20) {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT * FROM (
           SELECT * FROM vw_fixture_results
           WHERE status = 'Completed'
           ORDER BY match_date DESC, match_id DESC
         ) WHERE ROWNUM <= :lim`,
        { lim: parseInt(limit) }
      );
    } finally {
      await conn.close();
    }
  },

  // ── PL/SQL Functions ──────────────────────────────────────────────────────

  /** calculate_points(wins, draws) */
  async calculatePoints(wins, draws) {
    const conn = await getConnection();
    try {
      const out = await execFunction(
        conn,
        `BEGIN :result := calculate_points(:p_wins, :p_draws); END;`,
        {
          result:  { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
          p_wins:  { val: parseInt(wins),  dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_draws: { val: parseInt(draws), dir: oracledb.BIND_IN, type: oracledb.NUMBER }
        }
      );
      return out.result;
    } finally {
      await conn.close();
    }
  },

  /** goal_difference(goals_for, goals_against) */
  async goalDifference(goalsFor, goalsAgainst) {
    const conn = await getConnection();
    try {
      const out = await execFunction(
        conn,
        `BEGIN :result := goal_difference(:p_for, :p_against); END;`,
        {
          result:    { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
          p_for:     { val: parseInt(goalsFor),      dir: oracledb.BIND_IN, type: oracledb.NUMBER },
          p_against: { val: parseInt(goalsAgainst),  dir: oracledb.BIND_IN, type: oracledb.NUMBER }
        }
      );
      return out.result;
    } finally {
      await conn.close();
    }
  },

  /** top_scorer(league_id) */
  async getTopScorerByLeague(leagueId) {
    const conn = await getConnection();
    try {
      const out = await execFunction(
        conn,
        `BEGIN :result := top_scorer(:p_league_id); END;`,
        {
          result:      { dir: oracledb.BIND_OUT,  type: oracledb.STRING, maxSize: 300 },
          p_league_id: { val: parseInt(leagueId), dir: oracledb.BIND_IN, type: oracledb.NUMBER }
        }
      );
      return out.result;
    } finally {
      await conn.close();
    }
  },

  /** league_leader(league_id) */
  async getLeagueLeader(leagueId) {
    const conn = await getConnection();
    try {
      const out = await execFunction(
        conn,
        `BEGIN :result := league_leader(:p_league_id); END;`,
        {
          result:      { dir: oracledb.BIND_OUT,  type: oracledb.STRING, maxSize: 200 },
          p_league_id: { val: parseInt(leagueId), dir: oracledb.BIND_IN, type: oracledb.NUMBER }
        }
      );
      return out.result;
    } finally {
      await conn.close();
    }
  },

  /** player_rating(player_id) */
  async getPlayerRating(playerId) {
    const conn = await getConnection();
    try {
      const out = await execFunction(
        conn,
        `BEGIN :result := player_rating(:p_player_id); END;`,
        {
          result:      { dir: oracledb.BIND_OUT,  type: oracledb.NUMBER },
          p_player_id: { val: parseInt(playerId), dir: oracledb.BIND_IN, type: oracledb.NUMBER }
        }
      );
      return out.result;
    } finally {
      await conn.close();
    }
  }
};

module.exports = ReportsModel;
