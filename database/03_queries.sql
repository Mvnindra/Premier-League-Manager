SET LINESIZE 180;
SET PAGESIZE 100;

PROMPT ============================================================
PROMPT Module 8: SQL Queries for Premier League Management System
PROMPT Includes 15 basic queries, 15 complex queries, and views.
PROMPT ============================================================

PROMPT
PROMPT Creating reporting views...

CREATE OR REPLACE VIEW vw_league_table AS
SELECT
    ls.position AS league_position,
    l.league_name,
    l.season,
    t.team_id,
    t.team_name,
    t.short_name,
    ls.played,
    ls.wins,
    ls.draws,
    ls.losses,
    ls.goals_for,
    ls.goals_against,
    ls.goal_difference,
    ls.points
FROM league_standings ls
JOIN league l ON l.league_id = ls.league_id
JOIN team t ON t.team_id = ls.team_id;

CREATE OR REPLACE VIEW vw_top_scorers AS
SELECT
    RANK() OVER (
        ORDER BY ps.goals DESC, ps.assists DESC, p.player_name ASC
    ) AS scorer_rank,
    p.player_id,
    p.player_name,
    t.team_name,
    p.position,
    ps.goals,
    ps.assists,
    ps.matches_played
FROM player_statistics ps
JOIN player p ON p.player_id = ps.player_id
JOIN team t ON t.team_id = p.team_id
WHERE ps.goals > 0;

CREATE OR REPLACE VIEW vw_top_assists AS
SELECT
    RANK() OVER (
        ORDER BY ps.assists DESC, ps.goals DESC, p.player_name ASC
    ) AS assist_rank,
    p.player_id,
    p.player_name,
    t.team_name,
    p.position,
    ps.assists,
    ps.goals,
    ps.matches_played
FROM player_statistics ps
JOIN player p ON p.player_id = ps.player_id
JOIN team t ON t.team_id = p.team_id
WHERE ps.assists > 0;

CREATE OR REPLACE VIEW vw_fixture_results AS
SELECT
    m.match_id,
    m.match_date,
    m.match_time,
    ht.team_name AS home_team,
    at.team_name AS away_team,
    s.stadium_name,
    r.referee_name,
    m.home_goals,
    m.away_goals,
    m.home_goals || ' - ' || m.away_goals AS score,
    m.status
FROM matches m
JOIN team ht ON ht.team_id = m.home_team_id
JOIN team at ON at.team_id = m.away_team_id
JOIN stadium s ON s.stadium_id = m.stadium_id
JOIN referee r ON r.referee_id = m.referee_id;

CREATE OR REPLACE VIEW vw_dashboard_summary AS
SELECT
    (SELECT COUNT(*) FROM team) AS total_teams,
    (SELECT COUNT(*) FROM player) AS total_players,
    (SELECT COUNT(*) FROM matches WHERE status = 'Completed') AS matches_played,
    (SELECT COUNT(*) FROM matches WHERE status = 'Scheduled') AS upcoming_fixtures,
    (SELECT COUNT(*) FROM match_event WHERE event_type = 'Goal') AS total_goals,
    (SELECT ROUND(AVG(home_goals + away_goals), 2)
     FROM matches
     WHERE status = 'Completed') AS average_goals_per_match
FROM dual;

PROMPT Views created.

PROMPT
PROMPT ============================================================
PROMPT 15 BASIC SQL QUERIES
PROMPT ============================================================

PROMPT Basic Query 1 - Display all teams
SELECT team_id, team_name, short_name, founded_year
FROM team
ORDER BY team_name;

PROMPT Basic Query 2 - Display all players
SELECT player_id, player_name, jersey_number, position, nationality, age
FROM player
ORDER BY player_name;

PROMPT Basic Query 3 - Display players from Arsenal
SELECT player_id, player_name, jersey_number, position
FROM player
WHERE team_id = 1
ORDER BY jersey_number;

PROMPT Basic Query 4 - Search players by name
SELECT player_id, player_name, position, nationality
FROM player
WHERE UPPER(player_name) LIKE UPPER('%son%')
ORDER BY player_name;

PROMPT Basic Query 5 - Display all goalkeepers
SELECT player_id, player_name, team_id, nationality
FROM player
WHERE position = 'Goalkeeper'
ORDER BY player_name;

PROMPT Basic Query 6 - Display all managers
SELECT manager_id, manager_name, nationality, age, team_id
FROM manager
ORDER BY manager_name;

PROMPT Basic Query 7 - Display stadiums by highest capacity
SELECT stadium_id, stadium_name, city, capacity
FROM stadium
ORDER BY capacity DESC;

PROMPT Basic Query 8 - Display all referees
SELECT referee_id, referee_name, nationality, experience_years
FROM referee
ORDER BY experience_years DESC;

PROMPT Basic Query 9 - Display scheduled matches
SELECT match_id, home_team_id, away_team_id, match_date, match_time, status
FROM matches
WHERE status = 'Scheduled'
ORDER BY match_date, match_time;

PROMPT Basic Query 10 - Display completed match results
SELECT match_id, home_team_id, away_team_id,
       home_goals || ' - ' || away_goals AS score,
       match_date
FROM matches
WHERE status = 'Completed'
ORDER BY match_date, match_id;

PROMPT Basic Query 11 - Count total teams
SELECT COUNT(*) AS total_teams
FROM team;

PROMPT Basic Query 12 - Count total players
SELECT COUNT(*) AS total_players
FROM player;

PROMPT Basic Query 13 - Count matches by status
SELECT status, COUNT(*) AS total_matches
FROM matches
GROUP BY status
ORDER BY status;

PROMPT Basic Query 14 - Display player statistics ordered by goals
SELECT player_id, matches_played, goals, assists, yellow_cards, red_cards
FROM player_statistics
ORDER BY goals DESC, assists DESC;

PROMPT Basic Query 15 - Display team statistics ordered by points
SELECT team_id, played, wins, draws, losses,
       goals_for, goals_against, goal_difference, points
FROM team_statistics
ORDER BY points DESC, goal_difference DESC, goals_for DESC;

PROMPT
PROMPT ============================================================
PROMPT 15 COMPLEX SQL QUERIES
PROMPT ============================================================

PROMPT Complex Query 1 - Current league table using view
SELECT league_position, team_name, played, wins, draws, losses,
       goals_for, goals_against, goal_difference, points
FROM vw_league_table
ORDER BY league_position;

PROMPT Complex Query 2 - Top 10 goal scorers using window function
SELECT scorer_rank, player_name, team_name, position, goals, assists, matches_played
FROM vw_top_scorers
WHERE scorer_rank <= 10
ORDER BY scorer_rank, goals DESC, player_name;

PROMPT Complex Query 3 - Top 10 assist providers using window function
SELECT assist_rank, player_name, team_name, position, assists, goals, matches_played
FROM vw_top_assists
WHERE assist_rank <= 10
ORDER BY assist_rank, assists DESC, player_name;

PROMPT Complex Query 4 - Recent completed results with club, stadium, and referee names
SELECT match_id, match_date, home_team, away_team, score, stadium_name, referee_name
FROM vw_fixture_results
WHERE status = 'Completed'
ORDER BY match_date DESC, match_id DESC;

PROMPT Complex Query 5 - Upcoming fixtures with full match details
SELECT match_id, match_date, match_time, home_team, away_team, stadium_name, referee_name
FROM vw_fixture_results
WHERE status = 'Scheduled'
ORDER BY match_date, match_time;

PROMPT Complex Query 6 - Dashboard summary
SELECT total_teams, total_players, matches_played, upcoming_fixtures,
       total_goals, average_goals_per_match
FROM vw_dashboard_summary;

PROMPT Complex Query 7 - Team profile with manager, stadium, and statistics
SELECT
    t.team_name,
    t.short_name,
    m.manager_name,
    s.stadium_name,
    s.city,
    s.capacity,
    ts.played,
    ts.wins,
    ts.draws,
    ts.losses,
    ts.points
FROM team t
JOIN manager m ON m.team_id = t.team_id
JOIN stadium s ON s.team_id = t.team_id
JOIN team_statistics ts ON ts.team_id = t.team_id
ORDER BY ts.points DESC, ts.goal_difference DESC;

PROMPT Complex Query 8 - Player goal contributions with ranking
SELECT
    RANK() OVER (
        ORDER BY (ps.goals + ps.assists) DESC, ps.goals DESC, p.player_name
    ) AS contribution_rank,
    p.player_name,
    t.team_name,
    p.position,
    ps.goals,
    ps.assists,
    (ps.goals + ps.assists) AS goal_contributions
FROM player_statistics ps
JOIN player p ON p.player_id = ps.player_id
JOIN team t ON t.team_id = p.team_id
WHERE (ps.goals + ps.assists) > 0
ORDER BY contribution_rank, p.player_name;

PROMPT Complex Query 9 - Highest scoring completed match
SELECT match_id, match_date, home_team, away_team, score, total_goals
FROM (
    SELECT
        match_id,
        match_date,
        home_team,
        away_team,
        score,
        (home_goals + away_goals) AS total_goals
    FROM vw_fixture_results
    WHERE status = 'Completed'
    ORDER BY (home_goals + away_goals) DESC, match_date DESC
)
WHERE ROWNUM = 1;

PROMPT Complex Query 10 - Average goals per completed match
SELECT
    COUNT(*) AS completed_matches,
    SUM(home_goals + away_goals) AS total_goals,
    ROUND(AVG(home_goals + away_goals), 2) AS average_goals
FROM matches
WHERE status = 'Completed';

PROMPT Complex Query 11 - Teams with goal difference above league average
SELECT t.team_name, ts.goal_difference, ts.points
FROM team_statistics ts
JOIN team t ON t.team_id = ts.team_id
WHERE ts.goal_difference > (
    SELECT AVG(goal_difference)
    FROM team_statistics
)
ORDER BY ts.goal_difference DESC, ts.points DESC;

PROMPT Complex Query 12 - Teams with at least two completed matches using GROUP BY and HAVING
SELECT
    t.team_name,
    COUNT(m.match_id) AS matches_played,
    SUM(
        CASE
            WHEN m.home_team_id = t.team_id THEN m.home_goals
            ELSE m.away_goals
        END
    ) AS goals_scored,
    SUM(
        CASE
            WHEN m.home_team_id = t.team_id THEN m.away_goals
            ELSE m.home_goals
        END
    ) AS goals_conceded
FROM team t
JOIN matches m
    ON m.home_team_id = t.team_id
    OR m.away_team_id = t.team_id
WHERE m.status = 'Completed'
GROUP BY t.team_name
HAVING COUNT(m.match_id) >= 2
ORDER BY goals_scored DESC, goals_conceded ASC;

PROMPT Complex Query 13 - Best and worst defence ranking using window functions
SELECT
    t.team_name,
    ts.goals_against,
    DENSE_RANK() OVER (ORDER BY ts.goals_against ASC) AS best_defence_rank,
    DENSE_RANK() OVER (ORDER BY ts.goals_against DESC) AS worst_defence_rank
FROM team_statistics ts
JOIN team t ON t.team_id = ts.team_id
ORDER BY ts.goals_against ASC, t.team_name;

PROMPT Complex Query 14 - Match event timeline with players and assists
SELECT
    me.match_id,
    ht.team_name || ' vs ' || at.team_name AS fixture,
    me.event_minute,
    me.event_type,
    t.team_name AS event_team,
    p.player_name AS player_name,
    ap.player_name AS assist_by
FROM match_event me
JOIN matches m ON m.match_id = me.match_id
JOIN team ht ON ht.team_id = m.home_team_id
JOIN team at ON at.team_id = m.away_team_id
JOIN team t ON t.team_id = me.team_id
JOIN player p ON p.player_id = me.player_id
LEFT JOIN player ap ON ap.player_id = me.assist_player_id
ORDER BY me.match_id, me.event_minute, me.event_id;

PROMPT Complex Query 15 - Squad market value summary using aggregate and HAVING
SELECT
    t.team_name,
    COUNT(p.player_id) AS squad_size,
    SUM(p.market_value) AS total_market_value,
    ROUND(AVG(p.market_value), 2) AS average_market_value,
    MIN(p.market_value) AS lowest_market_value,
    MAX(p.market_value) AS highest_market_value
FROM team t
JOIN player p ON p.team_id = t.team_id
GROUP BY t.team_name
HAVING COUNT(p.player_id) >= 10
ORDER BY total_market_value DESC;

PROMPT ============================================================
PROMPT Module 8 query script completed.
PROMPT ============================================================
