SET DEFINE OFF;

PROMPT Loading Premier League Management sample data...

INSERT INTO league (league_id, league_name, country, season, start_date, end_date)
VALUES (1, 'Premier League', 'England', '2025/26',
        TO_DATE('2025-08-15', 'YYYY-MM-DD'),
        TO_DATE('2026-05-24', 'YYYY-MM-DD'));

INSERT INTO admin_user (admin_id, username, admin_password, role)
VALUES (1, 'admin', 'admin123', 'Admin');

INSERT INTO admin_user (admin_id, username, admin_password, role)
VALUES (2, 'viewer', 'viewer123', 'Viewer');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (1, 1, 'Arsenal', 'ARS', 1886, 'assets/logos/arsenal.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (2, 1, 'Manchester City', 'MCI', 1880, 'assets/logos/man_city.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (3, 1, 'Liverpool', 'LIV', 1892, 'assets/logos/liverpool.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (4, 1, 'Chelsea', 'CHE', 1905, 'assets/logos/chelsea.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (5, 1, 'Manchester United', 'MUN', 1878, 'assets/logos/man_united.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (6, 1, 'Tottenham Hotspur', 'TOT', 1882, 'assets/logos/tottenham.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (7, 1, 'Newcastle United', 'NEW', 1892, 'assets/logos/newcastle.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (8, 1, 'Aston Villa', 'AVL', 1874, 'assets/logos/aston_villa.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (9, 1, 'Brighton & Hove Albion', 'BHA', 1901, 'assets/logos/brighton.png');

INSERT INTO team (team_id, league_id, team_name, short_name, founded_year, logo_path)
VALUES (10, 1, 'West Ham United', 'WHU', 1895, 'assets/logos/west_ham.png');

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (1, 1, 'Adrian Cole', 'Spain', 43);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (2, 2, 'Nathan Briggs', 'England', 48);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (3, 3, 'Rafael Mendes', 'Portugal', 46);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (4, 4, 'Thomas Reed', 'England', 41);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (5, 5, 'Erik Novak', 'Netherlands', 50);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (6, 6, 'Julian Hart', 'England', 44);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (7, 7, 'Victor Shaw', 'Scotland', 47);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (8, 8, 'Carlo Bennett', 'Italy', 52);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (9, 9, 'Graham Ellis', 'England', 39);

INSERT INTO manager (manager_id, team_id, manager_name, nationality, age)
VALUES (10, 10, 'Mateo Clarke', 'Argentina', 45);

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (1, 1, 'Emirates Stadium', 60260, 'London');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (2, 2, 'Etihad Stadium', 55097, 'Manchester');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (3, 3, 'Anfield', 61276, 'Liverpool');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (4, 4, 'Stamford Bridge', 40343, 'London');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (5, 5, 'Old Trafford', 74310, 'Manchester');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (6, 6, 'Tottenham Hotspur Stadium', 62850, 'London');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (7, 7, 'St James'' Park', 52305, 'Newcastle');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (8, 8, 'Villa Park', 42657, 'Birmingham');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (9, 9, 'Amex Stadium', 31800, 'Brighton');

INSERT INTO stadium (stadium_id, team_id, stadium_name, capacity, city)
VALUES (10, 10, 'London Stadium', 62500, 'London');

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (1, 'Daniel Webb', 'England', 12);

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (2, 'Simon Harper', 'England', 10);

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (3, 'James Ellis', 'England', 8);

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (4, 'Robert Lane', 'England', 11);

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (5, 'Peter Brooks', 'England', 7);

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (6, 'Anthony West', 'England', 9);

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (7, 'Martin Shaw', 'England', 13);

INSERT INTO referee (referee_id, referee_name, nationality, experience_years)
VALUES (8, 'Oliver Grant', 'England', 6);

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (101, 1, 'Aaron Hale', 1, 'Goalkeeper', 'England', 27, 188, 22000000, 'assets/players/101.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (102, 1, 'Ben Carter', 2, 'Defender', 'England', 25, 183, 28000000, 'assets/players/102.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (103, 1, 'Tomas Vega', 3, 'Defender', 'Spain', 28, 186, 32000000, 'assets/players/103.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (104, 1, 'Malik Mensah', 4, 'Defender', 'Ghana', 24, 181, 30000000, 'assets/players/104.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (105, 1, 'Owen Price', 5, 'Midfielder', 'Wales', 26, 178, 26000000, 'assets/players/105.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (106, 1, 'Lucas Ferreira', 6, 'Midfielder', 'Brazil', 23, 176, 45000000, 'assets/players/106.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (107, 1, 'Noah Adler', 8, 'Midfielder', 'Germany', 27, 180, 40000000, 'assets/players/107.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (108, 1, 'Ethan Ward', 9, 'Forward', 'England', 22, 182, 55000000, 'assets/players/108.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (109, 1, 'Samuel Okoro', 10, 'Forward', 'Nigeria', 25, 184, 48000000, 'assets/players/109.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (110, 1, 'Leo Martins', 11, 'Forward', 'Portugal', 24, 179, 60000000, 'assets/players/110.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (111, 2, 'Oliver Stone', 1, 'Goalkeeper', 'England', 29, 190, 25000000, 'assets/players/111.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (112, 2, 'Ruben Costa', 2, 'Defender', 'Portugal', 27, 187, 52000000, 'assets/players/112.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (113, 2, 'Jack Wilson', 3, 'Defender', 'England', 24, 184, 41000000, 'assets/players/113.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (114, 2, 'Mateo Silva', 4, 'Defender', 'Brazil', 26, 186, 49000000, 'assets/players/114.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (115, 2, 'Dylan Hughes', 5, 'Midfielder', 'Wales', 25, 179, 38000000, 'assets/players/115.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (116, 2, 'Bruno Alves', 6, 'Midfielder', 'Portugal', 28, 177, 65000000, 'assets/players/116.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (117, 2, 'Kai Fischer', 8, 'Midfielder', 'Germany', 23, 181, 57000000, 'assets/players/117.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (118, 2, 'Adam Sterling', 9, 'Forward', 'England', 24, 180, 68000000, 'assets/players/118.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (119, 2, 'Gabriel Santos', 10, 'Forward', 'Brazil', 25, 183, 74000000, 'assets/players/119.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (120, 2, 'Henry Brooks', 11, 'Forward', 'England', 22, 178, 61000000, 'assets/players/120.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (121, 3, 'James Porter', 1, 'Goalkeeper', 'England', 30, 191, 26000000, 'assets/players/121.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (122, 3, 'Connor Evans', 2, 'Defender', 'Wales', 26, 183, 31000000, 'assets/players/122.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (123, 3, 'Diego Ruiz', 3, 'Defender', 'Spain', 27, 185, 44000000, 'assets/players/123.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (124, 3, 'Ibrahim Diallo', 4, 'Defender', 'Senegal', 24, 188, 36000000, 'assets/players/124.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (125, 3, 'Mason Hill', 5, 'Midfielder', 'England', 25, 178, 34000000, 'assets/players/125.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (126, 3, 'Thiago Ramos', 6, 'Midfielder', 'Brazil', 28, 176, 58000000, 'assets/players/126.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (127, 3, 'Yusuf Khan', 8, 'Midfielder', 'England', 23, 179, 47000000, 'assets/players/127.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (128, 3, 'Ryan Cole', 9, 'Forward', 'England', 24, 181, 69000000, 'assets/players/128.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (129, 3, 'Luis Andrade', 10, 'Forward', 'Colombia', 25, 180, 64000000, 'assets/players/129.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (130, 3, 'David King', 11, 'Forward', 'England', 26, 184, 72000000, 'assets/players/130.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (131, 4, 'Oscar Bennett', 1, 'Goalkeeper', 'England', 28, 189, 23000000, 'assets/players/131.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (132, 4, 'Reece Allen', 2, 'Defender', 'England', 25, 182, 35000000, 'assets/players/132.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (133, 4, 'Hugo Martin', 3, 'Defender', 'France', 27, 186, 43000000, 'assets/players/133.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (134, 4, 'Caleb Johnson', 4, 'Defender', 'USA', 24, 185, 39000000, 'assets/players/134.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (135, 4, 'Andre Lewis', 5, 'Midfielder', 'Jamaica', 26, 178, 33000000, 'assets/players/135.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (136, 4, 'Finn Cooper', 6, 'Midfielder', 'England', 22, 177, 46000000, 'assets/players/136.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (137, 4, 'Enzo Marino', 8, 'Midfielder', 'Argentina', 23, 176, 62000000, 'assets/players/137.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (138, 4, 'Nathan Gray', 9, 'Forward', 'England', 25, 181, 50000000, 'assets/players/138.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (139, 4, 'Victor Nwosu', 10, 'Forward', 'Nigeria', 24, 183, 56000000, 'assets/players/139.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (140, 4, 'Daniel Scott', 11, 'Forward', 'Scotland', 23, 179, 48000000, 'assets/players/140.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (141, 5, 'George Turner', 1, 'Goalkeeper', 'England', 29, 190, 24000000, 'assets/players/141.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (142, 5, 'Harry Walker', 2, 'Defender', 'England', 26, 184, 34000000, 'assets/players/142.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (143, 5, 'Ivan Petrov', 3, 'Defender', 'Serbia', 27, 187, 37000000, 'assets/players/143.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (144, 5, 'Sam Roberts', 4, 'Defender', 'England', 24, 183, 31000000, 'assets/players/144.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (145, 5, 'Marcus Lee', 5, 'Midfielder', 'England', 25, 179, 36000000, 'assets/players/145.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (146, 5, 'Pablo Romero', 6, 'Midfielder', 'Spain', 28, 177, 54000000, 'assets/players/146.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (147, 5, 'Jaden Murphy', 8, 'Midfielder', 'Ireland', 22, 176, 42000000, 'assets/players/147.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (148, 5, 'Tyler Adams', 9, 'Forward', 'USA', 24, 181, 52000000, 'assets/players/148.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (149, 5, 'Karim Hassan', 10, 'Forward', 'Morocco', 25, 182, 58000000, 'assets/players/149.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (150, 5, 'Mason Clarke', 11, 'Forward', 'England', 23, 180, 49000000, 'assets/players/150.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (151, 6, 'Alfie Brown', 1, 'Goalkeeper', 'England', 28, 188, 21000000, 'assets/players/151.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (152, 6, 'Sergio Molina', 2, 'Defender', 'Spain', 27, 183, 30000000, 'assets/players/152.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (153, 6, 'Theo Green', 3, 'Defender', 'England', 24, 185, 33000000, 'assets/players/153.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (154, 6, 'Niko Kovac', 4, 'Defender', 'Croatia', 26, 187, 35000000, 'assets/players/154.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (155, 6, 'Jamie Fox', 5, 'Midfielder', 'England', 25, 178, 29000000, 'assets/players/155.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (156, 6, 'Arjun Patel', 6, 'Midfielder', 'India', 23, 176, 27000000, 'assets/players/156.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (157, 6, 'Marco Rossi', 8, 'Midfielder', 'Italy', 28, 180, 41000000, 'assets/players/157.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (158, 6, 'Finn Davies', 9, 'Forward', 'Wales', 24, 181, 45000000, 'assets/players/158.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (159, 6, 'Kenji Sato', 10, 'Forward', 'Japan', 25, 179, 47000000, 'assets/players/159.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (160, 6, 'Liam Foster', 11, 'Forward', 'England', 22, 180, 43000000, 'assets/players/160.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (161, 7, 'Peter Young', 1, 'Goalkeeper', 'England', 30, 191, 19000000, 'assets/players/161.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (162, 7, 'Max Cooper', 2, 'Defender', 'England', 26, 183, 27000000, 'assets/players/162.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (163, 7, 'Jacob Long', 3, 'Defender', 'England', 28, 186, 26000000, 'assets/players/163.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (164, 7, 'Faisal Ali', 4, 'Defender', 'Saudi Arabia', 25, 184, 28000000, 'assets/players/164.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (165, 7, 'Callum Ross', 5, 'Midfielder', 'Scotland', 27, 178, 24000000, 'assets/players/165.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (166, 7, 'Stefan Bauer', 6, 'Midfielder', 'Germany', 24, 180, 32000000, 'assets/players/166.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (167, 7, 'Omar Farah', 8, 'Midfielder', 'Egypt', 23, 177, 30000000, 'assets/players/167.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (168, 7, 'Ben Nelson', 9, 'Forward', 'England', 25, 182, 36000000, 'assets/players/168.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (169, 7, 'Miguel Torres', 10, 'Forward', 'Mexico', 26, 179, 39000000, 'assets/players/169.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (170, 7, 'Chris Morgan', 11, 'Forward', 'England', 22, 181, 33000000, 'assets/players/170.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (171, 8, 'Arthur Mills', 1, 'Goalkeeper', 'England', 29, 190, 20000000, 'assets/players/171.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (172, 8, 'Daniel Hughes', 2, 'Defender', 'Wales', 27, 184, 28000000, 'assets/players/172.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (173, 8, 'Leo Sanchez', 3, 'Defender', 'Argentina', 25, 186, 35000000, 'assets/players/173.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (174, 8, 'Kwame Boateng', 4, 'Defender', 'Ghana', 24, 185, 31000000, 'assets/players/174.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (175, 8, 'Elliott James', 5, 'Midfielder', 'England', 26, 179, 30000000, 'assets/players/175.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (176, 8, 'Rodrigo Lima', 6, 'Midfielder', 'Brazil', 28, 177, 44000000, 'assets/players/176.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (177, 8, 'Sean Kelly', 8, 'Midfielder', 'Ireland', 23, 178, 34000000, 'assets/players/177.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (178, 8, 'Patrick Doyle', 9, 'Forward', 'Ireland', 25, 182, 47000000, 'assets/players/178.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (179, 8, 'Andre Gomes', 10, 'Forward', 'Portugal', 26, 181, 43000000, 'assets/players/179.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (180, 8, 'Tom Wright', 11, 'Forward', 'England', 22, 180, 39000000, 'assets/players/180.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (181, 9, 'Cameron Reed', 1, 'Goalkeeper', 'England', 27, 189, 18000000, 'assets/players/181.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (182, 9, 'Toby Clark', 2, 'Defender', 'England', 24, 183, 24000000, 'assets/players/182.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (183, 9, 'Milan Novak', 3, 'Defender', 'Czech Republic', 26, 186, 27000000, 'assets/players/183.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (184, 9, 'Felix Bauer', 4, 'Defender', 'Germany', 23, 184, 28000000, 'assets/players/184.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (185, 9, 'Harvey Bell', 5, 'Midfielder', 'England', 25, 178, 26000000, 'assets/players/185.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (186, 9, 'Carlos Mendes', 6, 'Midfielder', 'Portugal', 27, 176, 35000000, 'assets/players/186.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (187, 9, 'Jiro Tanaka', 8, 'Midfielder', 'Japan', 24, 174, 37000000, 'assets/players/187.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (188, 9, 'Luke Palmer', 9, 'Forward', 'England', 23, 181, 42000000, 'assets/players/188.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (189, 9, 'Pedro Nunes', 10, 'Forward', 'Brazil', 25, 179, 45000000, 'assets/players/189.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (190, 9, 'Isaac Moore', 11, 'Forward', 'England', 22, 180, 40000000, 'assets/players/190.png');

INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (191, 10, 'Lewis Grant', 1, 'Goalkeeper', 'England', 30, 190, 17000000, 'assets/players/191.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (192, 10, 'Aaron Scott', 2, 'Defender', 'Scotland', 26, 183, 23000000, 'assets/players/192.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (193, 10, 'Matteo Bianchi', 3, 'Defender', 'Italy', 28, 186, 30000000, 'assets/players/193.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (194, 10, 'Jordan White', 4, 'Defender', 'England', 25, 185, 27000000, 'assets/players/194.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (195, 10, 'Charlie Hayes', 5, 'Midfielder', 'England', 27, 178, 25000000, 'assets/players/195.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (196, 10, 'Samuel Reed', 6, 'Midfielder', 'England', 24, 177, 32000000, 'assets/players/196.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (197, 10, 'Nico Alvarez', 8, 'Midfielder', 'Argentina', 23, 176, 38000000, 'assets/players/197.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (198, 10, 'Reuben Clark', 9, 'Forward', 'England', 25, 182, 41000000, 'assets/players/198.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (199, 10, 'Kwesi Mensah', 10, 'Forward', 'Ghana', 26, 181, 43000000, 'assets/players/199.png');
INSERT INTO player (player_id, team_id, player_name, jersey_number, position, nationality, age, height_cm, market_value, photo_path)
VALUES (200, 10, 'Alex Dawson', 11, 'Forward', 'England', 22, 180, 35000000, 'assets/players/200.png');

INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (1, 1, 1, 2, 1, 1, TO_DATE('2025-08-16', 'YYYY-MM-DD'), '15:00', 2, 2, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (2, 1, 3, 4, 3, 2, TO_DATE('2025-08-16', 'YYYY-MM-DD'), '17:30', 3, 1, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (3, 1, 5, 6, 5, 3, TO_DATE('2025-08-17', 'YYYY-MM-DD'), '16:00', 1, 0, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (4, 1, 7, 8, 7, 4, TO_DATE('2025-08-17', 'YYYY-MM-DD'), '18:30', 0, 2, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (5, 1, 9, 10, 9, 5, TO_DATE('2025-08-18', 'YYYY-MM-DD'), '20:00', 2, 1, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (6, 1, 2, 3, 2, 1, TO_DATE('2025-08-23', 'YYYY-MM-DD'), '15:00', 1, 2, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (7, 1, 4, 1, 4, 2, TO_DATE('2025-08-23', 'YYYY-MM-DD'), '17:30', 2, 0, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (8, 1, 6, 9, 6, 3, TO_DATE('2025-08-24', 'YYYY-MM-DD'), '16:00', 1, 1, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (9, 1, 8, 5, 8, 4, TO_DATE('2025-08-24', 'YYYY-MM-DD'), '18:30', 2, 2, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (10, 1, 10, 7, 10, 5, TO_DATE('2025-08-25', 'YYYY-MM-DD'), '20:00', 3, 0, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (11, 1, 1, 3, 1, 6, TO_DATE('2025-08-30', 'YYYY-MM-DD'), '15:00', 1, 3, 'Completed');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (12, 1, 2, 4, 2, 7, TO_DATE('2025-08-30', 'YYYY-MM-DD'), '17:30', 4, 2, 'Completed');

INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (13, 1, 5, 7, 5, 8, TO_DATE('2025-09-06', 'YYYY-MM-DD'), '15:00', 0, 0, 'Scheduled');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (14, 1, 8, 6, 8, 1, TO_DATE('2025-09-06', 'YYYY-MM-DD'), '17:30', 0, 0, 'Scheduled');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (15, 1, 9, 2, 9, 2, TO_DATE('2025-09-07', 'YYYY-MM-DD'), '16:00', 0, 0, 'Scheduled');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (16, 1, 10, 1, 10, 3, TO_DATE('2025-09-07', 'YYYY-MM-DD'), '18:30', 0, 0, 'Scheduled');
INSERT INTO matches (match_id, league_id, home_team_id, away_team_id, stadium_id, referee_id, match_date, match_time, home_goals, away_goals, status)
VALUES (17, 1, 4, 5, 4, 4, TO_DATE('2025-09-08', 'YYYY-MM-DD'), '20:00', 0, 0, 'Scheduled');

INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (1, 1, 1, 108, 106, 'Goal', 12);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (2, 1, 2, 119, 116, 'Goal', 28);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (3, 1, 1, 110, 107, 'Goal', 61);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (4, 1, 2, 120, 118, 'Goal', 78);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (5, 2, 3, 128, 126, 'Goal', 9);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (6, 2, 4, 139, 136, 'Goal', 21);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (7, 2, 3, 130, 127, 'Goal', 54);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (8, 2, 3, 129, 125, 'Goal', 83);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (9, 3, 5, 149, 146, 'Goal', 67);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (10, 4, 8, 179, 176, 'Goal', 34);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (11, 4, 8, 178, 177, 'Goal', 70);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (12, 5, 9, 189, 186, 'Goal', 18);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (13, 5, 10, 199, 196, 'Goal', 44);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (14, 5, 9, 190, 187, 'Goal', 75);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (15, 6, 2, 119, 117, 'Goal', 24);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (16, 6, 3, 130, 126, 'Goal', 49);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (17, 6, 3, 128, 127, 'Goal', 88);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (18, 7, 4, 138, 136, 'Goal', 37);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (19, 7, 4, 140, 135, 'Goal', 62);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (20, 8, 6, 159, 156, 'Goal', 52);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (21, 8, 9, 188, 185, 'Goal', 73);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (22, 9, 8, 178, 176, 'Goal', 16);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (23, 9, 5, 150, 146, 'Goal', 39);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (24, 9, 8, 180, 177, 'Goal', 55);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (25, 9, 5, 149, 147, 'Goal', 82);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (26, 10, 10, 198, 196, 'Goal', 11);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (27, 10, 10, 199, 197, 'Goal', 45);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (28, 10, 10, 200, 195, 'Goal', 68);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (29, 11, 3, 129, 127, 'Goal', 22);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (30, 11, 1, 109, 105, 'Goal', 35);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (31, 11, 3, 130, 126, 'Goal', 59);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (32, 11, 3, 128, 125, 'Goal', 76);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (33, 12, 2, 118, 116, 'Goal', 8);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (34, 12, 4, 138, 135, 'Goal', 20);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (35, 12, 2, 119, 117, 'Goal', 42);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (36, 12, 2, 120, 116, 'Goal', 50);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (37, 12, 4, 140, 136, 'Goal', 64);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (38, 12, 2, 119, 115, 'Goal', 86);

INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (39, 1, 1, 103, NULL, 'Yellow Card', 44);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (40, 1, 2, 112, NULL, 'Yellow Card', 72);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (41, 2, 4, 133, NULL, 'Yellow Card', 30);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (42, 2, 3, 123, NULL, 'Yellow Card', 58);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (43, 3, 6, 153, NULL, 'Yellow Card', 75);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (44, 4, 7, 163, NULL, 'Red Card', 82);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (45, 5, 10, 193, NULL, 'Yellow Card', 66);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (46, 6, 2, 114, NULL, 'Yellow Card', 70);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (47, 7, 1, 102, NULL, 'Yellow Card', 18);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (48, 8, 9, 183, NULL, 'Yellow Card', 81);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (49, 9, 5, 143, NULL, 'Yellow Card', 27);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (50, 10, 7, 164, NULL, 'Yellow Card', 55);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (51, 11, 1, 104, NULL, 'Red Card', 89);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (52, 12, 4, 134, NULL, 'Yellow Card', 33);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (53, 12, 2, 113, NULL, 'Yellow Card', 76);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (54, 3, 5, 147, NULL, 'Substitution', 60);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (55, 8, 6, 157, NULL, 'Substitution', 65);
INSERT INTO match_event (event_id, match_id, team_id, player_id, assist_player_id, event_type, event_minute)
VALUES (56, 12, 2, 117, NULL, 'Substitution', 70);

INSERT INTO player_statistics (
    player_stat_id, player_id, matches_played, goals, assists,
    yellow_cards, red_cards, minutes_played
)
SELECT
    seq_player_statistics.NEXTVAL,
    p.player_id,
    0, 0, 0, 0, 0, 0
FROM player p;

UPDATE player_statistics ps
SET matches_played = (
        SELECT COUNT(DISTINCT m.match_id)
        FROM matches m
        JOIN player p ON p.player_id = ps.player_id
        WHERE m.status = 'Completed'
          AND (m.home_team_id = p.team_id OR m.away_team_id = p.team_id)
    ),
    minutes_played = (
        SELECT COUNT(DISTINCT m.match_id) * 90
        FROM matches m
        JOIN player p ON p.player_id = ps.player_id
        WHERE m.status = 'Completed'
          AND (m.home_team_id = p.team_id OR m.away_team_id = p.team_id)
    ),
    goals = (
        SELECT COUNT(*)
        FROM match_event me
        WHERE me.player_id = ps.player_id
          AND me.event_type = 'Goal'
    ),
    assists = (
        SELECT COUNT(*)
        FROM match_event me
        WHERE me.assist_player_id = ps.player_id
          AND me.event_type = 'Goal'
    ),
    yellow_cards = (
        SELECT COUNT(*)
        FROM match_event me
        WHERE me.player_id = ps.player_id
          AND me.event_type = 'Yellow Card'
    ),
    red_cards = (
        SELECT COUNT(*)
        FROM match_event me
        WHERE me.player_id = ps.player_id
          AND me.event_type = 'Red Card'
    );

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (1, 1, 3, 0, 1, 2, 3, 7, -4, 1);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (2, 2, 3, 1, 1, 1, 7, 6, 1, 4);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (3, 3, 3, 3, 0, 0, 8, 3, 5, 9);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (4, 4, 3, 1, 0, 2, 5, 7, -2, 3);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (5, 5, 2, 1, 1, 0, 3, 2, 1, 4);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (6, 6, 2, 0, 1, 1, 1, 2, -1, 1);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (7, 7, 2, 0, 0, 2, 0, 5, -5, 0);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (8, 8, 2, 1, 1, 0, 4, 2, 2, 4);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (9, 9, 2, 1, 1, 0, 3, 2, 1, 4);

INSERT INTO team_statistics (
    team_stat_id, team_id, played, wins, draws, losses,
    goals_for, goals_against, goal_difference, points
)
VALUES (10, 10, 2, 1, 0, 1, 4, 2, 2, 3);

INSERT INTO league_standings (
    standing_id, league_id, team_id, position, played, wins, draws,
    losses, goals_for, goals_against, goal_difference, points
)
SELECT
    seq_league_standings.NEXTVAL,
    1,
    t.team_id,
    ROW_NUMBER() OVER (
        ORDER BY ts.points DESC,
                 ts.goal_difference DESC,
                 ts.goals_for DESC,
                 t.team_name ASC
    ) AS position,
    ts.played,
    ts.wins,
    ts.draws,
    ts.losses,
    ts.goals_for,
    ts.goals_against,
    ts.goal_difference,
    ts.points
FROM team_statistics ts
JOIN team t ON t.team_id = ts.team_id;

COMMIT;

PROMPT Rebuilding sequences after explicit sample IDs...

DROP SEQUENCE seq_league;
CREATE SEQUENCE seq_league START WITH 2 INCREMENT BY 1;

DROP SEQUENCE seq_team;
CREATE SEQUENCE seq_team START WITH 11 INCREMENT BY 1;

DROP SEQUENCE seq_manager;
CREATE SEQUENCE seq_manager START WITH 11 INCREMENT BY 1;

DROP SEQUENCE seq_stadium;
CREATE SEQUENCE seq_stadium START WITH 11 INCREMENT BY 1;

DROP SEQUENCE seq_player;
CREATE SEQUENCE seq_player START WITH 201 INCREMENT BY 1;

DROP SEQUENCE seq_referee;
CREATE SEQUENCE seq_referee START WITH 9 INCREMENT BY 1;

DROP SEQUENCE seq_matches;
CREATE SEQUENCE seq_matches START WITH 18 INCREMENT BY 1;

DROP SEQUENCE seq_match_event;
CREATE SEQUENCE seq_match_event START WITH 57 INCREMENT BY 1;

DROP SEQUENCE seq_player_statistics;
CREATE SEQUENCE seq_player_statistics START WITH 101 INCREMENT BY 1;

DROP SEQUENCE seq_team_statistics;
CREATE SEQUENCE seq_team_statistics START WITH 11 INCREMENT BY 1;

DROP SEQUENCE seq_league_standings;
CREATE SEQUENCE seq_league_standings START WITH 11 INCREMENT BY 1;

DROP SEQUENCE seq_admin_user;
CREATE SEQUENCE seq_admin_user START WITH 3 INCREMENT BY 1;

PROMPT Sample data loaded successfully.
