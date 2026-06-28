const { getConnection } = require('../config/db');
const { execQuery, execQueryOne } = require('../utils/oracleHelper');

const PlayerStatisticsModel = {
  async findAll() {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT ps.player_stat_id, ps.player_id,
                ps.matches_played, ps.goals, ps.assists,
                ps.yellow_cards, ps.red_cards, ps.minutes_played,
                p.player_name, p.position, p.jersey_number,
                t.team_name,
                 t.team_id,
                 t.logo_url
           FROM player_statistics ps
           JOIN player p ON p.player_id = ps.player_id
           JOIN team t ON t.team_id = p.team_id
          ORDER BY ps.goals DESC, ps.assists DESC, p.player_name`
      );
    } finally {
      await conn.close();
    }
  },

  async findByPlayer(playerId) {
    const conn = await getConnection();
    try {
      return await execQueryOne(
        conn,
        `SELECT ps.player_stat_id, ps.player_id,
                ps.matches_played, ps.goals, ps.assists,
                ps.yellow_cards, ps.red_cards, ps.minutes_played,
                p.player_name, p.position, p.nationality, p.age,
                t.team_name, t.logo_url
           FROM player_statistics ps
           JOIN player p ON p.player_id = ps.player_id
           JOIN team t ON t.team_id = p.team_id
          WHERE ps.player_id = :player_id`,
        { player_id: parseInt(playerId) }
      );
    } finally {
      await conn.close();
    }
  }
};

const TeamStatisticsModel = {
  async findAll() {
    const conn = await getConnection();
    try {
      return await execQuery(
        conn,
        `SELECT ts.team_stat_id, ts.team_id,
                ts.played, ts.wins, ts.draws, ts.losses,
                ts.goals_for, ts.goals_against, ts.goal_difference, ts.points,
                t.team_name, t.short_name , t.logo_url
           FROM team_statistics ts
           JOIN team t ON t.team_id = ts.team_id
          ORDER BY ts.points DESC, ts.goal_difference DESC, ts.goals_for DESC`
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
        `SELECT ts.team_stat_id, ts.team_id,
                ts.played, ts.wins, ts.draws, ts.losses,
                ts.goals_for, ts.goals_against, ts.goal_difference, ts.points,
                t.team_name, t.short_name, t.logo_url
           FROM team_statistics ts
           JOIN team t ON t.team_id = ts.team_id
          WHERE ts.team_id = :team_id`,
        { team_id: parseInt(teamId) }
      );
    } finally {
      await conn.close();
    }
  }
};

module.exports = { PlayerStatisticsModel, TeamStatisticsModel };
