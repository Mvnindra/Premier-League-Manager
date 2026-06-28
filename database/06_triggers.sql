SET SERVEROUTPUT ON;

PROMPT ============================================================
PROMPT Module 11: PL/SQL Triggers
PROMPT Premier League Management and Statistics System
PROMPT ============================================================

PROMPT Creating trigger TRG_MATCHES_VALIDATE...

CREATE OR REPLACE TRIGGER trg_matches_validate
BEFORE INSERT OR UPDATE ON matches
FOR EACH ROW
DECLARE
    v_start_date    DATE;
    v_end_date      DATE;
    v_team_count    NUMBER;
    v_stadium_count NUMBER;
    v_referee_count NUMBER;
BEGIN
    IF :NEW.home_team_id = :NEW.away_team_id THEN
        RAISE_APPLICATION_ERROR(-20201, 'A team cannot play against itself.');
    END IF;

    IF :NEW.home_goals IS NULL OR :NEW.away_goals IS NULL
       OR :NEW.home_goals < 0 OR :NEW.away_goals < 0 THEN
        RAISE_APPLICATION_ERROR(-20202, 'Match goals cannot be null or negative.');
    END IF;

    IF :NEW.status IS NULL
       OR :NEW.status NOT IN ('Scheduled', 'Completed', 'Cancelled') THEN
        RAISE_APPLICATION_ERROR(-20215, 'Invalid match status.');
    END IF;

    IF :NEW.match_time IS NULL
       OR NOT REGEXP_LIKE(:NEW.match_time, '^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$') THEN
        RAISE_APPLICATION_ERROR(-20203, 'Match time must be in HH24:MI format.');
    END IF;

    SELECT start_date, end_date
    INTO v_start_date, v_end_date
    FROM league
    WHERE league_id = :NEW.league_id;

    IF TRUNC(:NEW.match_date) < TRUNC(v_start_date)
       OR TRUNC(:NEW.match_date) > TRUNC(v_end_date) THEN
        RAISE_APPLICATION_ERROR(-20204, 'Match date is outside the league season.');
    END IF;

    SELECT COUNT(*)
    INTO v_team_count
    FROM team
    WHERE league_id = :NEW.league_id
      AND team_id IN (:NEW.home_team_id, :NEW.away_team_id);

    IF v_team_count <> 2 THEN
        RAISE_APPLICATION_ERROR(-20205, 'Both teams must belong to the selected league.');
    END IF;

    SELECT COUNT(*)
    INTO v_stadium_count
    FROM stadium
    WHERE stadium_id = :NEW.stadium_id
      AND team_id = :NEW.home_team_id;

    IF v_stadium_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20206, 'Match stadium must belong to the home team.');
    END IF;

    SELECT COUNT(*)
    INTO v_referee_count
    FROM referee
    WHERE referee_id = :NEW.referee_id;

    IF v_referee_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20207, 'Referee does not exist.');
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20208, 'League does not exist.');
END trg_matches_validate;
/

SHOW ERRORS TRIGGER trg_matches_validate

PROMPT Creating trigger TRG_MATCHES_NO_DUPLICATE...

CREATE OR REPLACE TRIGGER trg_matches_no_duplicate
AFTER INSERT OR UPDATE OF league_id, home_team_id, away_team_id, match_date, status
ON matches
DECLARE
    v_duplicate_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_duplicate_count
    FROM (
        SELECT
            league_id,
            TRUNC(match_date) AS fixture_date,
            LEAST(home_team_id, away_team_id) AS team_one,
            GREATEST(home_team_id, away_team_id) AS team_two
        FROM matches
        WHERE status <> 'Cancelled'
        GROUP BY
            league_id,
            TRUNC(match_date),
            LEAST(home_team_id, away_team_id),
            GREATEST(home_team_id, away_team_id)
        HAVING COUNT(*) > 1
    );

    IF v_duplicate_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20209, 'Duplicate fixture found for the same teams on the same date.');
    END IF;
END trg_matches_no_duplicate;
/

SHOW ERRORS TRIGGER trg_matches_no_duplicate

PROMPT Creating trigger TRG_MATCH_RESULT_STANDINGS...

CREATE OR REPLACE TRIGGER trg_match_result_standings
FOR UPDATE OF home_goals, away_goals, status ON matches
COMPOUND TRIGGER
    TYPE league_map_type IS TABLE OF BOOLEAN INDEX BY PLS_INTEGER;
    g_changed_leagues league_map_type;

    AFTER EACH ROW IS
    BEGIN
        IF :OLD.status = 'Completed' OR :NEW.status = 'Completed' THEN
            g_changed_leagues(:NEW.league_id) := TRUE;
        END IF;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
        v_league_id PLS_INTEGER;
    BEGIN
        v_league_id := g_changed_leagues.FIRST;

        WHILE v_league_id IS NOT NULL LOOP
            update_standings(v_league_id);
            v_league_id := g_changed_leagues.NEXT(v_league_id);
        END LOOP;
    END AFTER STATEMENT;
END trg_match_result_standings;
/

SHOW ERRORS TRIGGER trg_match_result_standings

PROMPT Creating trigger TRG_MATCH_EVENT_VALIDATE...

CREATE OR REPLACE TRIGGER trg_match_event_validate
BEFORE INSERT OR UPDATE ON match_event
FOR EACH ROW
DECLARE
    v_home_team_id   NUMBER;
    v_away_team_id   NUMBER;
    v_player_team_id NUMBER;
    v_assist_team_id NUMBER;
BEGIN
    SELECT home_team_id, away_team_id
    INTO v_home_team_id, v_away_team_id
    FROM matches
    WHERE match_id = :NEW.match_id;

    IF :NEW.team_id NOT IN (v_home_team_id, v_away_team_id) THEN
        RAISE_APPLICATION_ERROR(-20210, 'Event team must be one of the teams in the match.');
    END IF;

    SELECT team_id
    INTO v_player_team_id
    FROM player
    WHERE player_id = :NEW.player_id;

    IF v_player_team_id <> :NEW.team_id THEN
        RAISE_APPLICATION_ERROR(-20211, 'Event player must belong to the event team.');
    END IF;

    IF :NEW.event_type <> 'Goal' AND :NEW.assist_player_id IS NOT NULL THEN
        RAISE_APPLICATION_ERROR(-20212, 'Assist player can only be stored with goal events.');
    END IF;

    IF :NEW.event_type = 'Goal' AND :NEW.assist_player_id IS NOT NULL THEN
        SELECT team_id
        INTO v_assist_team_id
        FROM player
        WHERE player_id = :NEW.assist_player_id;

        IF v_assist_team_id <> :NEW.team_id THEN
            RAISE_APPLICATION_ERROR(-20213, 'Assist player must belong to the same team as the scorer.');
        END IF;
    END IF;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        RAISE_APPLICATION_ERROR(-20214, 'Invalid match, player, or assist player in match event.');
END trg_match_event_validate;
/

SHOW ERRORS TRIGGER trg_match_event_validate

PROMPT Creating trigger TRG_MATCH_EVENT_UPDATE_STATS...

CREATE OR REPLACE TRIGGER trg_match_event_update_stats
AFTER INSERT ON match_event
FOR EACH ROW
BEGIN
    IF :NEW.event_type = 'Goal' THEN
        MERGE INTO player_statistics ps
        USING (
            SELECT :NEW.player_id AS player_id
            FROM dual
        ) src
        ON (ps.player_id = src.player_id)
        WHEN MATCHED THEN
            UPDATE SET ps.goals = ps.goals + 1
        WHEN NOT MATCHED THEN
            INSERT (
                player_stat_id, player_id, matches_played, goals, assists,
                yellow_cards, red_cards, minutes_played
            )
            VALUES (
                seq_player_statistics.NEXTVAL, src.player_id, 0, 1, 0, 0, 0, 0
            );

        IF :NEW.assist_player_id IS NOT NULL THEN
            MERGE INTO player_statistics ps
            USING (
                SELECT :NEW.assist_player_id AS player_id
                FROM dual
            ) src
            ON (ps.player_id = src.player_id)
            WHEN MATCHED THEN
                UPDATE SET ps.assists = ps.assists + 1
            WHEN NOT MATCHED THEN
                INSERT (
                    player_stat_id, player_id, matches_played, goals, assists,
                    yellow_cards, red_cards, minutes_played
                )
                VALUES (
                    seq_player_statistics.NEXTVAL, src.player_id, 0, 0, 1, 0, 0, 0
                );
        END IF;
    ELSIF :NEW.event_type = 'Assist' THEN
        MERGE INTO player_statistics ps
        USING (
            SELECT :NEW.player_id AS player_id
            FROM dual
        ) src
        ON (ps.player_id = src.player_id)
        WHEN MATCHED THEN
            UPDATE SET ps.assists = ps.assists + 1
        WHEN NOT MATCHED THEN
            INSERT (
                player_stat_id, player_id, matches_played, goals, assists,
                yellow_cards, red_cards, minutes_played
            )
            VALUES (
                seq_player_statistics.NEXTVAL, src.player_id, 0, 0, 1, 0, 0, 0
            );
    ELSIF :NEW.event_type = 'Yellow Card' THEN
        MERGE INTO player_statistics ps
        USING (
            SELECT :NEW.player_id AS player_id
            FROM dual
        ) src
        ON (ps.player_id = src.player_id)
        WHEN MATCHED THEN
            UPDATE SET ps.yellow_cards = ps.yellow_cards + 1
        WHEN NOT MATCHED THEN
            INSERT (
                player_stat_id, player_id, matches_played, goals, assists,
                yellow_cards, red_cards, minutes_played
            )
            VALUES (
                seq_player_statistics.NEXTVAL, src.player_id, 0, 0, 0, 1, 0, 0
            );
    ELSIF :NEW.event_type = 'Red Card' THEN
        MERGE INTO player_statistics ps
        USING (
            SELECT :NEW.player_id AS player_id
            FROM dual
        ) src
        ON (ps.player_id = src.player_id)
        WHEN MATCHED THEN
            UPDATE SET ps.red_cards = ps.red_cards + 1
        WHEN NOT MATCHED THEN
            INSERT (
                player_stat_id, player_id, matches_played, goals, assists,
                yellow_cards, red_cards, minutes_played
            )
            VALUES (
                seq_player_statistics.NEXTVAL, src.player_id, 0, 0, 0, 0, 1, 0
            );
    END IF;
END trg_match_event_update_stats;
/

SHOW ERRORS TRIGGER trg_match_event_update_stats

PROMPT ============================================================
PROMPT Trigger script completed.
PROMPT ============================================================

PROMPT Example trigger test commands:
PROMPT EXEC update_match_result(13, 2, 1)
PROMPT SELECT * FROM vw_league_table ORDER BY league_position;
PROMPT INSERT INTO match_event(event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute) VALUES(seq_match_event.NEXTVAL, 13, 5, 149, 146, 'Goal', 22);
PROMPT SELECT player_id, goals, assists FROM player_statistics WHERE player_id IN (149, 146);
