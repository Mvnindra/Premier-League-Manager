import api from './axios';

const d = r => r.data.data; // Extract data from standard response

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login:   (body)  => api.post('/auth/login', body).then(d),
  me:      ()      => api.get('/auth/me').then(d),
};

// ── Leagues ───────────────────────────────────────────────────────────────────
export const leagueApi = {
  getAll:  ()        => api.get('/leagues').then(d),
  getOne:  id        => api.get(`/leagues/${id}`).then(d),
  create:  body      => api.post('/leagues', body).then(d),
  update:  (id, body)=> api.put(`/leagues/${id}`, body).then(d),
  remove:  id        => api.delete(`/leagues/${id}`).then(d),
};

// ── Teams ─────────────────────────────────────────────────────────────────────
export const teamApi = {
  getAll:     (params) => api.get('/teams', { params }).then(d),
  getOne:     id       => api.get(`/teams/${id}`).then(d),
  create:     body     => api.post('/teams', body).then(d),
  update:     (id, body) => api.put(`/teams/${id}`, body).then(d),
  remove:     id       => api.delete(`/teams/${id}`).then(d),
  uploadLogo: (id, file) => {
    const fd = new FormData(); fd.append('logo', file);
    return api.post(`/teams/${id}/logo`, fd, { headers: { 'Content-Type': 'multipart/form-data' }}).then(d);
  },
};

// ── Managers ──────────────────────────────────────────────────────────────────
export const managerApi = {
  getAll:  ()          => api.get('/managers').then(d),
  getOne:  id          => api.get(`/managers/${id}`).then(d),
  create:  body        => api.post('/managers', body).then(d),
  update:  (id, body)  => api.put(`/managers/${id}`, body).then(d),
  remove:  id          => api.delete(`/managers/${id}`).then(d),
};

// ── Stadiums ──────────────────────────────────────────────────────────────────
export const stadiumApi = {
  getAll:  ()          => api.get('/stadiums').then(d),
  getOne:  id          => api.get(`/stadiums/${id}`).then(d),
  create:  body        => api.post('/stadiums', body).then(d),
  update:  (id, body)  => api.put(`/stadiums/${id}`, body).then(d),
  remove:  id          => api.delete(`/stadiums/${id}`).then(d),
};

// ── Players ───────────────────────────────────────────────────────────────────
export const playerApi = {
  getAll:    (params)     => api.get('/players', { params }).then(d),
  getOne:    id           => api.get(`/players/${id}`).then(d),
  register:  body         => api.post('/players', body).then(d),
  update:    (id, body)   => api.put(`/players/${id}`, body).then(d),
  remove:    id           => api.delete(`/players/${id}`).then(d),
  transfer:  (id, body)   => api.post(`/players/${id}/transfer`, body).then(d),
  uploadPhoto: (id, file) => {
    const fd = new FormData(); fd.append('photo', file);
    return api.post(`/players/${id}/photo`, fd, { headers: { 'Content-Type': 'multipart/form-data' }}).then(d);
  },
};

// ── Referees ──────────────────────────────────────────────────────────────────
export const refereeApi = {
  getAll:  ()          => api.get('/referees').then(d),
  getOne:  id          => api.get(`/referees/${id}`).then(d),
  create:  body        => api.post('/referees', body).then(d),
  update:  (id, body)  => api.put(`/referees/${id}`, body).then(d),
  remove:  id          => api.delete(`/referees/${id}`).then(d),
};

// ── Matches ───────────────────────────────────────────────────────────────────
export const matchApi = {
  getAll:       (params) => api.get('/matches', { params }).then(d),
  getOne:       id       => api.get(`/matches/${id}`).then(d),
  schedule:     body     => api.post('/matches/schedule', body).then(d),
  updateResult: (id, body) => api.put(`/matches/${id}/result`, body).then(d),
  cancel:       id       => api.put(`/matches/${id}/cancel`).then(d),
};

// ── Match Events ──────────────────────────────────────────────────────────────
export const matchEventApi = {
  getAll:      (params) => api.get('/match-events', { params }).then(d),
  getByMatch:  matchId  => api.get(`/match-events/match/${matchId}`).then(d),
  getOne:      id       => api.get(`/match-events/${id}`).then(d),
  create:      body     => api.post('/match-events', body).then(d),
  remove:      id       => api.delete(`/match-events/${id}`).then(d),
};

// ── Statistics ────────────────────────────────────────────────────────────────
export const statisticsApi = {
  allPlayers:   ()         => api.get('/statistics/players').then(d),
  playerStats:  playerId   => api.get(`/statistics/players/${playerId}`).then(d),
  playerRating: playerId   => api.get(`/statistics/players/${playerId}/rating`).then(d),
  allTeams:     ()         => api.get('/statistics/teams').then(d),
  teamStats:    teamId     => api.get(`/statistics/teams/${teamId}`).then(d),
};

// ── Standings ─────────────────────────────────────────────────────────────────
export const standingsApi = {
  getAll:      (params)   => api.get('/standings', { params }).then(d),
  getByLeague: leagueId   => api.get(`/standings/${leagueId}`).then(d),
  recalculate: leagueId   => api.post(`/standings/recalculate/${leagueId}`).then(d),
};

// ── Reports ───────────────────────────────────────────────────────────────────
export const reportsApi = {
  dashboard:       ()          => api.get('/reports/dashboard').then(d),
  leagueTable:     (params)    => api.get('/reports/league-table', { params }).then(d),
  topScorers:      (limit)     => api.get('/reports/top-scorers', { params: { limit } }).then(d),
  topAssists:      (limit)     => api.get('/reports/top-assists',  { params: { limit } }).then(d),
  fixtures:        ()          => api.get('/reports/fixtures').then(d),
  results:         (limit)     => api.get('/reports/results', { params: { limit } }).then(d),
  topScorerFn:     leagueId   => api.get(`/reports/top-scorer/${leagueId}`).then(d),
  leagueLeaderFn:  leagueId   => api.get(`/reports/league-leader/${leagueId}`).then(d),
  calculatePoints: (wins, draws) => api.get('/reports/calculate-points', { params: { wins, draws }}).then(d),
  goalDifference:  (goalsFor, goalsAgainst) => api.get('/reports/goal-difference', { params: { goalsFor, goalsAgainst }}).then(d),
};
