SET SERVEROUTPUT ON;

PROMPT ============================================================
PROMPT Module 10: PL/SQL Functions
PROMPT Premier League Management and Statistics System
PROMPT ============================================================

PROMPT Creating function CALCULATE_POINTS...

CREATE OR REPLACE FUNCTION calculate_points (
    p_wins  IN NUMBER,
    p_draws IN NUMBER
) RETURN NUMBER AS
BEGIN
    IF p_wins IS NULL OR p_draws IS NULL THEN
        RETURN 0;
    END IF;

    IF p_wins < 0 OR p_draws < 0 THEN
        RAISE_APPLICATION_ERROR(-20101, 'Wins and draws cannot be negative.');
    END IF;

    RETURN (p_wins * 3) + p_draws;
END calculate_points;
/

SHOW ERRORS FUNCTION calculate_points

PROMPT Creating function GOAL_DIFFERENCE...

CREATE OR REPLACE FUNCTION goal_difference (
    p_goals_for      IN NUMBER,
    p_goals_against  IN NUMBER
) RETURN NUMBER AS
BEGIN
    IF p_goals_for IS NULL OR p_goals_against IS NULL THEN
        RETURN 0;
    END IF;

    IF p_goals_for < 0 OR p_goals_against < 0 THEN
        RAISE_APPLICATION_ERROR(-20102, 'Goals cannot be negative.');
    END IF;

    RETURN p_goals_for - p_goals_against;
END goal_difference;
/

SHOW ERRORS FUNCTION goal_difference

PROMPT Creating function TOP_SCORER...

CREATE OR REPLACE FUNCTION top_scorer (
    p_league_id IN NUMBER
) RETURN VARCHAR2 AS
    v_top_scorer VARCHAR2(250);
BEGIN
    SELECT player_summary
    INTO v_top_scorer
    FROM (
        SELECT
            p.player_name || ' - ' || t.team_name ||
            ' (' || ps.goals || ' goals)' AS player_summary
        FROM player_statistics ps
        JOIN player p ON p.player_id = ps.player_id
        JOIN team t ON t.team_id = p.team_id
        WHERE t.league_id = p_league_id
        ORDER BY ps.goals DESC,
                 ps.assists DESC,
                 p.player_name ASC
    )
    WHERE ROWNUM = 1;

    RETURN v_top_scorer;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN 'No scorer found';
END top_scorer;
/

SHOW ERRORS FUNCTION top_scorer

PROMPT Creating function LEAGUE_LEADER...

CREATE OR REPLACE FUNCTION league_leader (
    p_league_id IN NUMBER
) RETURN VARCHAR2 AS
    v_leader VARCHAR2(150);
BEGIN
    SELECT team_name
    INTO v_leader
    FROM (
        SELECT
            t.team_name
        FROM league_standings ls
        JOIN team t ON t.team_id = ls.team_id
        WHERE ls.league_id = p_league_id
        ORDER BY ls.points DESC,
                 ls.goal_difference DESC,
                 ls.goals_for DESC,
                 t.team_name ASC
    )
    WHERE ROWNUM = 1;

    RETURN v_leader;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RETURN 'No league leader found';
END league_leader;
/

SHOW ERRORS FUNCTION league_leader

PROMPT Creating function PLAYER_RATING...

CREATE OR REPLACE FUNCTION player_rating (
    p_player_id IN NUMBER
) RETURN NUMBER AS
    v_goals          NUMBER;
    v_assists        NUMBER;
    v_matches_played NUMBER;
    v_yellow_cards   NUMBER;
    v_red_cards      NUMBER;
    v_minutes_played NUMBER;
    v_rating         NUMBER;
BEGIN
    SELECT
        goals,
        assists,
        matches_played,
        yellow_cards,
        red_cards,
        minutes_played
    INTO
        v_goals,
        v_assists,
        v_matches_played,
        v_yellow_cards,
        v_red_cards,
        v_minutes_played
    FROM player_statistics
    WHERE player_id = p_player_id;

    v_rating :=
        6
        + (v_goals * 0.35)
        + (v_assists * 0.25)
        + (v_matches_played * 0.10)
        + ((v_minutes_played / 90) * 0.05)
        - (v_yellow_cards * 0.20)
        - (v_red_cards * 0.70);

    RETURN ROUND(LEAST(10, GREATEST(0, v_rating)), 2);
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20103, 'Player statistics not found.');
END player_rating;
/

SHOW ERRORS FUNCTION player_rating

PROMPT ============================================================
PROMPT Function script completed.
PROMPT ============================================================

PROMPT Example execution commands:
PROMPT SELECT calculate_points(3, 2) AS points FROM dual;
PROMPT SELECT goal_difference(12, 7) AS goal_difference FROM dual;
PROMPT SELECT top_scorer(1) AS top_scorer FROM dual;
PROMPT SELECT league_leader(1) AS league_leader FROM dual;
PROMPT SELECT player_rating(119) AS player_rating FROM dual;
