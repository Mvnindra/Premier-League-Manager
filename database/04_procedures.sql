SET SERVEROUTPUT ON;

PROMPT ============================================================
PROMPT Module 9: PL/SQL Procedures
PROMPT Premier League Management and Statistics System
PROMPT ============================================================

PROMPT Creating procedure UPDATE_STANDINGS...

CREATE OR REPLACE PROCEDURE update_standings (
    p_league_id IN NUMBER
) AS
    v_league_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_league_count
    FROM league
    WHERE league_id = p_league_id;

    IF v_league_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20001, 'League does not exist.');
    END IF;

    MERGE INTO team_statistics ts
    USING (
        SELECT
            t.team_id,
            COUNT(m.match_id) AS played,
            NVL(SUM(
                CASE
                    WHEN m.home_team_id = t.team_id
                         AND m.home_goals > m.away_goals THEN 1
                    WHEN m.away_team_id = t.team_id
                         AND m.away_goals > m.home_goals THEN 1
                    ELSE 0
                END
            ), 0) AS wins,
            NVL(SUM(
                CASE
                    WHEN m.match_id IS NOT NULL
                         AND m.home_goals = m.away_goals THEN 1
                    ELSE 0
                END
            ), 0) AS draws,
            NVL(SUM(
                CASE
                    WHEN m.home_team_id = t.team_id
                         AND m.home_goals < m.away_goals THEN 1
                    WHEN m.away_team_id = t.team_id
                         AND m.away_goals < m.home_goals THEN 1
                    ELSE 0
                END
            ), 0) AS losses,
            NVL(SUM(
                CASE
                    WHEN m.home_team_id = t.team_id THEN m.home_goals
                    WHEN m.away_team_id = t.team_id THEN m.away_goals
                    ELSE 0
                END
            ), 0) AS goals_for,
            NVL(SUM(
                CASE
                    WHEN m.home_team_id = t.team_id THEN m.away_goals
                    WHEN m.away_team_id = t.team_id THEN m.home_goals
                    ELSE 0
                END
            ), 0) AS goals_against,
            NVL(SUM(
                CASE
                    WHEN m.home_team_id = t.team_id THEN m.home_goals
                    WHEN m.away_team_id = t.team_id THEN m.away_goals
                    ELSE 0
                END
            ), 0)
            -
            NVL(SUM(
                CASE
                    WHEN m.home_team_id = t.team_id THEN m.away_goals
                    WHEN m.away_team_id = t.team_id THEN m.home_goals
                    ELSE 0
                END
            ), 0) AS goal_difference,
            NVL(SUM(
                CASE
                    WHEN m.home_team_id = t.team_id
                         AND m.home_goals > m.away_goals THEN 3
                    WHEN m.away_team_id = t.team_id
                         AND m.away_goals > m.home_goals THEN 3
                    WHEN m.match_id IS NOT NULL
                         AND m.home_goals = m.away_goals THEN 1
                    ELSE 0
                END
            ), 0) AS points
        FROM team t
        LEFT JOIN matches m
            ON m.league_id = p_league_id
           AND m.status = 'Completed'
           AND (m.home_team_id = t.team_id OR m.away_team_id = t.team_id)
        WHERE t.league_id = p_league_id
        GROUP BY t.team_id
    ) calc
    ON (ts.team_id = calc.team_id)
    WHEN MATCHED THEN
        UPDATE SET
            ts.played = calc.played,
            ts.wins = calc.wins,
            ts.draws = calc.draws,
            ts.losses = calc.losses,
            ts.goals_for = calc.goals_for,
            ts.goals_against = calc.goals_against,
            ts.goal_difference = calc.goal_difference,
            ts.points = calc.points
    WHEN NOT MATCHED THEN
        INSERT (
            team_stat_id, team_id, played, wins, draws, losses,
            goals_for, goals_against, goal_difference, points
        )
        VALUES (
            seq_team_statistics.NEXTVAL, calc.team_id, calc.played,
            calc.wins, calc.draws, calc.losses, calc.goals_for,
            calc.goals_against, calc.goal_difference, calc.points
        );

    DELETE FROM league_standings
    WHERE league_id = p_league_id;

    INSERT INTO league_standings (
        standing_id, league_id, team_id, position, played, wins, draws,
        losses, goals_for, goals_against, goal_difference, points
    )
    SELECT
        seq_league_standings.NEXTVAL,
        p_league_id,
        ranked.team_id,
        ranked.league_position,
        ranked.played,
        ranked.wins,
        ranked.draws,
        ranked.losses,
        ranked.goals_for,
        ranked.goals_against,
        ranked.goal_difference,
        ranked.points
    FROM (
        SELECT
            t.team_id,
            ts.played,
            ts.wins,
            ts.draws,
            ts.losses,
            ts.goals_for,
            ts.goals_against,
            ts.goal_difference,
            ts.points,
            ROW_NUMBER() OVER (
                ORDER BY ts.points DESC,
                         ts.goal_difference DESC,
                         ts.goals_for DESC,
                         t.team_name ASC
            ) AS league_position
        FROM team t
        JOIN team_statistics ts ON ts.team_id = t.team_id
        WHERE t.league_id = p_league_id
    ) ranked;
END update_standings;
/

SHOW ERRORS PROCEDURE update_standings

PROMPT Creating procedure SCHEDULE_MATCH...

CREATE OR REPLACE PROCEDURE schedule_match (
    p_league_id     IN NUMBER,
    p_home_team_id  IN NUMBER,
    p_away_team_id  IN NUMBER,
    p_stadium_id    IN NUMBER,
    p_referee_id    IN NUMBER,
    p_match_date    IN DATE,
    p_match_time    IN VARCHAR2,
    p_new_match_id  OUT NUMBER
) AS
    v_start_date      DATE;
    v_end_date        DATE;
    v_team_count      NUMBER;
    v_stadium_count   NUMBER;
    v_referee_count   NUMBER;
    v_duplicate_count NUMBER;
BEGIN
    IF p_home_team_id = p_away_team_id THEN
        RAISE_APPLICATION_ERROR(-20002, 'Home team and away team cannot be the same.');
    END IF;

    SELECT start_date, end_date
    INTO v_start_date, v_end_date
    FROM league
    WHERE league_id = p_league_id;

    IF TRUNC(p_match_date) < TRUNC(v_start_date)
       OR TRUNC(p_match_date) > TRUNC(v_end_date) THEN
        RAISE_APPLICATION_ERROR(-20003, 'Match date is outside the league season.');
    END IF;

    IF p_match_time IS NULL
       OR NOT REGEXP_LIKE(p_match_time, '^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$') THEN
        RAISE_APPLICATION_ERROR(-20004, 'Match time must be in HH24:MI format.');
    END IF;

    SELECT COUNT(*)
    INTO v_team_count
    FROM team
    WHERE league_id = p_league_id
      AND team_id IN (p_home_team_id, p_away_team_id);

    IF v_team_count <> 2 THEN
        RAISE_APPLICATION_ERROR(-20005, 'Both teams must exist in the selected league.');
    END IF;

    SELECT COUNT(*)
    INTO v_stadium_count
    FROM stadium
    WHERE stadium_id = p_stadium_id
      AND team_id = p_home_team_id;

    IF v_stadium_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20006, 'The selected stadium must belong to the home team.');
    END IF;

    SELECT COUNT(*)
    INTO v_referee_count
    FROM referee
    WHERE referee_id = p_referee_id;

    IF v_referee_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20007, 'Referee does not exist.');
    END IF;

    SELECT COUNT(*)
    INTO v_duplicate_count
    FROM matches
    WHERE league_id = p_league_id
      AND TRUNC(match_date) = TRUNC(p_match_date)
      AND status <> 'Cancelled'
      AND (
          (home_team_id = p_home_team_id AND away_team_id = p_away_team_id)
          OR
          (home_team_id = p_away_team_id AND away_team_id = p_home_team_id)
      );

    IF v_duplicate_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20008, 'Duplicate fixture exists for these teams on this date.');
    END IF;

    p_new_match_id := seq_matches.NEXTVAL;

    INSERT INTO matches (
        match_id, league_id, home_team_id, away_team_id, stadium_id,
        referee_id, match_date, match_time, home_goals, away_goals, status
    )
    VALUES (
        p_new_match_id, p_league_id, p_home_team_id, p_away_team_id,
        p_stadium_id, p_referee_id, p_match_date, p_match_time,
        0, 0, 'Scheduled'
    );
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20009, 'League does not exist.');
END schedule_match;
/

SHOW ERRORS PROCEDURE schedule_match

PROMPT Creating procedure UPDATE_MATCH_RESULT...

CREATE OR REPLACE PROCEDURE update_match_result (
    p_match_id    IN NUMBER,
    p_home_goals  IN NUMBER,
    p_away_goals  IN NUMBER
) AS
    v_league_id NUMBER;
    v_status    VARCHAR2(20);
BEGIN
    IF p_home_goals IS NULL OR p_away_goals IS NULL
       OR p_home_goals < 0 OR p_away_goals < 0 THEN
        RAISE_APPLICATION_ERROR(-20010, 'Goals cannot be null or negative.');
    END IF;

    SELECT league_id, status
    INTO v_league_id, v_status
    FROM matches
    WHERE match_id = p_match_id
    FOR UPDATE;

    IF v_status = 'Cancelled' THEN
        RAISE_APPLICATION_ERROR(-20011, 'Cancelled matches cannot be updated.');
    END IF;

    UPDATE matches
    SET home_goals = p_home_goals,
        away_goals = p_away_goals,
        status = 'Completed'
    WHERE match_id = p_match_id;

    update_standings(v_league_id);
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20012, 'Match does not exist.');
END update_match_result;
/

SHOW ERRORS PROCEDURE update_match_result

PROMPT Creating procedure REGISTER_PLAYER...

CREATE OR REPLACE PROCEDURE register_player (
    p_team_id        IN NUMBER,
    p_player_name    IN VARCHAR2,
    p_jersey_number  IN NUMBER,
    p_position       IN VARCHAR2,
    p_nationality    IN VARCHAR2,
    p_age            IN NUMBER,
    p_height_cm      IN NUMBER,
    p_market_value   IN NUMBER,
    p_photo_path     IN VARCHAR2,
    p_new_player_id  OUT NUMBER
) AS
    v_team_count   NUMBER;
    v_jersey_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_team_count
    FROM team
    WHERE team_id = p_team_id;

    IF v_team_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20013, 'Team does not exist.');
    END IF;

    IF p_player_name IS NULL THEN
        RAISE_APPLICATION_ERROR(-20014, 'Player name is required.');
    END IF;

    IF p_position IS NULL
       OR p_position NOT IN ('Goalkeeper', 'Defender', 'Midfielder', 'Forward') THEN
        RAISE_APPLICATION_ERROR(-20015, 'Invalid player position.');
    END IF;

    IF p_jersey_number IS NULL OR p_jersey_number NOT BETWEEN 1 AND 99 THEN
        RAISE_APPLICATION_ERROR(-20016, 'Jersey number must be between 1 and 99.');
    END IF;

    IF p_age IS NOT NULL AND p_age NOT BETWEEN 16 AND 45 THEN
        RAISE_APPLICATION_ERROR(-20017, 'Player age must be between 16 and 45.');
    END IF;

    IF p_height_cm IS NOT NULL AND p_height_cm NOT BETWEEN 140 AND 230 THEN
        RAISE_APPLICATION_ERROR(-20018, 'Player height must be between 140 cm and 230 cm.');
    END IF;

    IF p_market_value IS NOT NULL AND p_market_value < 0 THEN
        RAISE_APPLICATION_ERROR(-20019, 'Market value cannot be negative.');
    END IF;

    SELECT COUNT(*)
    INTO v_jersey_count
    FROM player
    WHERE team_id = p_team_id
      AND jersey_number = p_jersey_number;

    IF v_jersey_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20020, 'Jersey number already exists for this team.');
    END IF;

    p_new_player_id := seq_player.NEXTVAL;

    INSERT INTO player (
        player_id, team_id, player_name, jersey_number, position,
        nationality, age, height_cm, market_value, photo_path
    )
    VALUES (
        p_new_player_id, p_team_id, p_player_name, p_jersey_number,
        p_position, p_nationality, p_age, p_height_cm,
        NVL(p_market_value, 0), p_photo_path
    );

    INSERT INTO player_statistics (
        player_stat_id, player_id, matches_played, goals, assists,
        yellow_cards, red_cards, minutes_played
    )
    VALUES (
        seq_player_statistics.NEXTVAL, p_new_player_id, 0, 0, 0, 0, 0, 0
    );
END register_player;
/

SHOW ERRORS PROCEDURE register_player

PROMPT Creating procedure TRANSFER_PLAYER...

CREATE OR REPLACE PROCEDURE transfer_player (
    p_player_id          IN NUMBER,
    p_new_team_id        IN NUMBER,
    p_new_jersey_number  IN NUMBER
) AS
    v_old_team_id  NUMBER;
    v_team_count   NUMBER;
    v_jersey_count NUMBER;
BEGIN
    IF p_new_jersey_number IS NULL OR p_new_jersey_number NOT BETWEEN 1 AND 99 THEN
        RAISE_APPLICATION_ERROR(-20021, 'New jersey number must be between 1 and 99.');
    END IF;

    SELECT team_id
    INTO v_old_team_id
    FROM player
    WHERE player_id = p_player_id
    FOR UPDATE;

    SELECT COUNT(*)
    INTO v_team_count
    FROM team
    WHERE team_id = p_new_team_id;

    IF v_team_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20022, 'New team does not exist.');
    END IF;

    SELECT COUNT(*)
    INTO v_jersey_count
    FROM player
    WHERE team_id = p_new_team_id
      AND jersey_number = p_new_jersey_number
      AND player_id <> p_player_id;

    IF v_jersey_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20023, 'Jersey number already exists for the new team.');
    END IF;

    UPDATE player
    SET team_id = p_new_team_id,
        jersey_number = p_new_jersey_number
    WHERE player_id = p_player_id;

    DBMS_OUTPUT.PUT_LINE(
        'Player transferred from team ' || v_old_team_id ||
        ' to team ' || p_new_team_id || '.'
    );
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20024, 'Player does not exist.');
END transfer_player;
/

SHOW ERRORS PROCEDURE transfer_player

PROMPT ============================================================
PROMPT Procedure script completed.
PROMPT ============================================================

PROMPT Example execution commands:
PROMPT VARIABLE new_match_id NUMBER
PROMPT EXEC schedule_match(1, 3, 5, 3, 2, TO_DATE('2025-09-13', 'YYYY-MM-DD'), '15:00', :new_match_id)
PROMPT PRINT new_match_id
PROMPT EXEC update_match_result(13, 2, 1)
PROMPT VARIABLE new_player_id NUMBER
PROMPT EXEC register_player(1, 'Demo Player', 12, 'Forward', 'England', 21, 181, 10000000, NULL, :new_player_id)
PROMPT PRINT new_player_id
PROMPT EXEC transfer_player(101, 2, 12)
PROMPT EXEC update_standings(1)
