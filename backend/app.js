require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initPool, closePool } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// ── Routes ────────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const leagueRoutes = require('./routes/leagueRoutes');
const teamRoutes = require('./routes/teamRoutes');
const playerRoutes = require('./routes/playerRoutes');
const matchRoutes = require('./routes/matchRoutes');
const { managerRouter, stadiumRouter, refereeRouter } = require('./routes/commonRoutes');
const { matchEventRouter, statisticsRouter, standingsRouter, reportsRouter } = require('./routes/featureRoutes');

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files (logos, player photos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── API Routes ────────────────────────────────────────────────────────────────
const API = '/api';
app.use(`${API}/auth`,          authRoutes);
app.use(`${API}/leagues`,       leagueRoutes);
app.use(`${API}/teams`,         teamRoutes);
app.use(`${API}/managers`,      managerRouter);
app.use(`${API}/stadiums`,      stadiumRouter);
app.use(`${API}/players`,       playerRoutes);
app.use(`${API}/referees`,      refereeRouter);
app.use(`${API}/matches`,       matchRoutes);
app.use(`${API}/match-events`,  matchEventRouter);
app.use(`${API}/statistics`,    statisticsRouter);
app.use(`${API}/standings`,     standingsRouter);
app.use(`${API}/reports`,       reportsRouter);

// Health check
app.get(`${API}/health`, (req, res) => {
  res.json({ success: true, message: 'Premier League API is running', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Central error handler (must be last)
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await initPool();
    app.listen(PORT, () => {
      console.log(`✅  Premier League API running on http://localhost:${PORT}`);
      console.log(`📋  Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌  Failed to start server:', err.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT',  async () => { await closePool(); process.exit(0); });
process.on('SIGTERM', async () => { await closePool(); process.exit(0); });

start();

module.exports = app;
