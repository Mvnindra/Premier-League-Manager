SET DEFINE OFF;

PROMPT ============================================================
PROMPT Module 6: SQL CREATE TABLE Statements
PROMPT Premier League Management and Statistics System
PROMPT Oracle SQL*Plus compatible script
PROMPT ============================================================

PROMPT Creating tables...

CREATE TABLE league (
    league_id    NUMBER,
    league_name  VARCHAR2(100) NOT NULL,
    country      VARCHAR2(50) NOT NULL,
    season       VARCHAR2(20) NOT NULL,
    start_date   DATE NOT NULL,
    end_date     DATE NOT NULL,

    CONSTRAINT pk_league PRIMARY KEY (league_id),
    CONSTRAINT chk_league_dates CHECK (end_date > start_date)
);

CREATE TABLE team (
    team_id       NUMBER,
    league_id     NUMBER NOT NULL,
    team_name     VARCHAR2(100) NOT NULL,
    short_name    VARCHAR2(10) NOT NULL,
    founded_year  NUMBER(4),
    logo_path     VARCHAR2(255),

    CONSTRAINT pk_team PRIMARY KEY (team_id),
    CONSTRAINT fk_team_league FOREIGN KEY (league_id)
        REFERENCES league(league_id),
    CONSTRAINT uk_team_name UNIQUE (team_name),
    CONSTRAINT uk_team_short_name UNIQUE (short_name),
    CONSTRAINT chk_team_founded_year CHECK (founded_year BETWEEN 1850 AND 2026)
);

CREATE TABLE manager (
    manager_id    NUMBER,
    team_id       NUMBER NOT NULL,
    manager_name  VARCHAR2(100) NOT NULL,
    nationality   VARCHAR2(50) NOT NULL,
    age           NUMBER(2),

    CONSTRAINT pk_manager PRIMARY KEY (manager_id),
    CONSTRAINT fk_manager_team FOREIGN KEY (team_id)
        REFERENCES team(team_id),
    CONSTRAINT uk_manager_team UNIQUE (team_id),
    CONSTRAINT chk_manager_age CHECK (age BETWEEN 25 AND 80)
);

CREATE TABLE stadium (
    stadium_id    NUMBER,
    team_id       NUMBER NOT NULL,
    stadium_name  VARCHAR2(100) NOT NULL,
    capacity      NUMBER NOT NULL,
    city          VARCHAR2(50) NOT NULL,

    CONSTRAINT pk_stadium PRIMARY KEY (stadium_id),
    CONSTRAINT fk_stadium_team FOREIGN KEY (team_id)
        REFERENCES team(team_id),
    CONSTRAINT uk_stadium_team UNIQUE (team_id),
    CONSTRAINT uk_stadium_name UNIQUE (stadium_name),
    CONSTRAINT chk_stadium_capacity CHECK (capacity > 0)
);

CREATE TABLE player (
    player_id      NUMBER,
    team_id        NUMBER NOT NULL,
    player_name    VARCHAR2(100) NOT NULL,
    jersey_number  NUMBER(2) NOT NULL,
    position       VARCHAR2(30) NOT NULL,
    nationality    VARCHAR2(50) NOT NULL,
    age            NUMBER(2),
    height_cm      NUMBER(5,2),
    market_value   NUMBER(12,2) DEFAULT 0,
    photo_path     VARCHAR2(255),

    CONSTRAINT pk_player PRIMARY KEY (player_id),
    CONSTRAINT fk_player_team FOREIGN KEY (team_id)
        REFERENCES team(team_id),
    CONSTRAINT uk_player_team_jersey UNIQUE (team_id, jersey_number),
    CONSTRAINT chk_player_jersey CHECK (jersey_number BETWEEN 1 AND 99),
    CONSTRAINT chk_player_position CHECK (
        position IN ('Goalkeeper', 'Defender', 'Midfielder', 'Forward')
    ),
    CONSTRAINT chk_player_age CHECK (age BETWEEN 16 AND 45),
    CONSTRAINT chk_player_height CHECK (height_cm BETWEEN 140 AND 230),
    CONSTRAINT chk_player_market_value CHECK (market_value >= 0)
);

CREATE TABLE referee (
    referee_id       NUMBER,
    referee_name     VARCHAR2(100) NOT NULL,
    nationality      VARCHAR2(50) NOT NULL,
    experience_years NUMBER(2) DEFAULT 0,

    CONSTRAINT pk_referee PRIMARY KEY (referee_id),
    CONSTRAINT chk_referee_experience CHECK (experience_years >= 0)
);

CREATE TABLE matches (
    match_id      NUMBER,
    league_id     NUMBER NOT NULL,
    home_team_id  NUMBER NOT NULL,
    away_team_id  NUMBER NOT NULL,
    stadium_id    NUMBER NOT NULL,
    referee_id    NUMBER NOT NULL,
    match_date    DATE NOT NULL,
    match_time    VARCHAR2(10) NOT NULL,
    home_goals    NUMBER(2) DEFAULT 0,
    away_goals    NUMBER(2) DEFAULT 0,
    status        VARCHAR2(20) DEFAULT 'Scheduled',

    CONSTRAINT pk_matches PRIMARY KEY (match_id),
    CONSTRAINT fk_matches_league FOREIGN KEY (league_id)
        REFERENCES league(league_id),
    CONSTRAINT fk_matches_home_team FOREIGN KEY (home_team_id)
        REFERENCES team(team_id),
    CONSTRAINT fk_matches_away_team FOREIGN KEY (away_team_id)
        REFERENCES team(team_id),
    CONSTRAINT fk_matches_stadium FOREIGN KEY (stadium_id)
        REFERENCES stadium(stadium_id),
    CONSTRAINT fk_matches_referee FOREIGN KEY (referee_id)
        REFERENCES referee(referee_id),
    CONSTRAINT chk_matches_different_teams CHECK (home_team_id <> away_team_id),
    CONSTRAINT chk_matches_home_goals CHECK (home_goals >= 0),
    CONSTRAINT chk_matches_away_goals CHECK (away_goals >= 0),
    CONSTRAINT chk_matches_status CHECK (
        status IN ('Scheduled', 'Completed', 'Cancelled')
    )
);

CREATE TABLE match_event (
    event_id          NUMBER,
    match_id          NUMBER NOT NULL,
    team_id           NUMBER NOT NULL,
    player_id         NUMBER NOT NULL,
    assist_player_id  NUMBER,
    event_type        VARCHAR2(30) NOT NULL,
    event_minute      NUMBER(3) NOT NULL,

    CONSTRAINT pk_match_event PRIMARY KEY (event_id),
    CONSTRAINT fk_event_match FOREIGN KEY (match_id)
        REFERENCES matches(match_id),
    CONSTRAINT fk_event_team FOREIGN KEY (team_id)
        REFERENCES team(team_id),
    CONSTRAINT fk_event_player FOREIGN KEY (player_id)
        REFERENCES player(player_id),
    CONSTRAINT fk_event_assist_player FOREIGN KEY (assist_player_id)
        REFERENCES player(player_id),
    CONSTRAINT chk_event_type CHECK (
        event_type IN ('Goal', 'Assist', 'Yellow Card', 'Red Card', 'Substitution')
    ),
    CONSTRAINT chk_event_minute CHECK (event_minute BETWEEN 1 AND 120),
    CONSTRAINT chk_event_assist_not_same CHECK (
        assist_player_id IS NULL OR assist_player_id <> player_id
    )
);

CREATE TABLE player_statistics (
    player_stat_id  NUMBER,
    player_id       NUMBER NOT NULL,
    matches_played  NUMBER DEFAULT 0,
    goals           NUMBER DEFAULT 0,
    assists         NUMBER DEFAULT 0,
    yellow_cards    NUMBER DEFAULT 0,
    red_cards       NUMBER DEFAULT 0,
    minutes_played  NUMBER DEFAULT 0,

    CONSTRAINT pk_player_statistics PRIMARY KEY (player_stat_id),
    CONSTRAINT fk_player_stats_player FOREIGN KEY (player_id)
        REFERENCES player(player_id),
    CONSTRAINT uk_player_stats_player UNIQUE (player_id),
    CONSTRAINT chk_player_stats_values CHECK (
        matches_played >= 0 AND
        goals >= 0 AND
        assists >= 0 AND
        yellow_cards >= 0 AND
        red_cards >= 0 AND
        minutes_played >= 0
    )
);

CREATE TABLE team_statistics (
    team_stat_id     NUMBER,
    team_id          NUMBER NOT NULL,
    played           NUMBER DEFAULT 0,
    wins             NUMBER DEFAULT 0,
    draws            NUMBER DEFAULT 0,
    losses           NUMBER DEFAULT 0,
    goals_for        NUMBER DEFAULT 0,
    goals_against    NUMBER DEFAULT 0,
    goal_difference  NUMBER DEFAULT 0,
    points           NUMBER DEFAULT 0,

    CONSTRAINT pk_team_statistics PRIMARY KEY (team_stat_id),
    CONSTRAINT fk_team_stats_team FOREIGN KEY (team_id)
        REFERENCES team(team_id),
    CONSTRAINT uk_team_stats_team UNIQUE (team_id),
    CONSTRAINT chk_team_stats_values CHECK (
        played >= 0 AND
        wins >= 0 AND
        draws >= 0 AND
        losses >= 0 AND
        goals_for >= 0 AND
        goals_against >= 0 AND
        points >= 0
    )
);

CREATE TABLE league_standings (
    standing_id      NUMBER,
    league_id        NUMBER NOT NULL,
    team_id          NUMBER NOT NULL,
    position         NUMBER NOT NULL,
    played           NUMBER DEFAULT 0,
    wins             NUMBER DEFAULT 0,
    draws            NUMBER DEFAULT 0,
    losses           NUMBER DEFAULT 0,
    goals_for        NUMBER DEFAULT 0,
    goals_against    NUMBER DEFAULT 0,
    goal_difference  NUMBER DEFAULT 0,
    points           NUMBER DEFAULT 0,

    CONSTRAINT pk_league_standings PRIMARY KEY (standing_id),
    CONSTRAINT fk_standings_league FOREIGN KEY (league_id)
        REFERENCES league(league_id),
    CONSTRAINT fk_standings_team FOREIGN KEY (team_id)
        REFERENCES team(team_id),
    CONSTRAINT uk_standings_league_team UNIQUE (league_id, team_id),
    CONSTRAINT chk_standings_position CHECK (position > 0)
);

CREATE TABLE admin_user (
    admin_id        NUMBER,
    username        VARCHAR2(50) NOT NULL,
    admin_password  VARCHAR2(100) NOT NULL,
    role            VARCHAR2(30) DEFAULT 'Admin',

    CONSTRAINT pk_admin_user PRIMARY KEY (admin_id),
    CONSTRAINT uk_admin_username UNIQUE (username),
    CONSTRAINT chk_admin_role CHECK (role IN ('Admin', 'Viewer'))
);

PROMPT Creating indexes...

CREATE INDEX idx_player_name ON player(player_name);
CREATE INDEX idx_player_team ON player(team_id);
CREATE INDEX idx_match_date ON matches(match_date);
CREATE INDEX idx_match_status ON matches(status);
CREATE INDEX idx_event_match ON match_event(match_id);
CREATE INDEX idx_event_player ON match_event(player_id);
CREATE INDEX idx_standings_sort
ON league_standings(points DESC, goal_difference DESC, goals_for DESC);

PROMPT Creating sequences...

CREATE SEQUENCE seq_league START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_team START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_manager START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_stadium START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_player START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_referee START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_matches START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_match_event START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_player_statistics START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_team_statistics START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_league_standings START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE seq_admin_user START WITH 1 INCREMENT BY 1;

PROMPT ============================================================
PROMPT Create table script completed successfully.
PROMPT ============================================================
