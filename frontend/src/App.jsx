import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { Teams, Managers, Stadiums, Referees } from './pages/SimplePages';
import Players from './pages/Players';
import Fixtures from './pages/Fixtures';
import MatchResults from './pages/MatchResults';
import MatchEvents from './pages/MatchEvents';
import LeagueStandings from './pages/LeagueStandings';
import PlayerStatistics from './pages/PlayerStatistics';
import TeamStatistics from './pages/TeamStatistics';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { token } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/" replace /> : <Login />} />

      <Route path="/" element={
        <ProtectedRoute><Layout /></ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="teams" element={<Teams />} />
        <Route path="players" element={<Players />} />
        <Route path="managers" element={<Managers />} />
        <Route path="stadiums" element={<Stadiums />} />
        <Route path="referees" element={<Referees />} />
        <Route path="fixtures" element={<Fixtures />} />
        <Route path="results" element={<MatchResults />} />
        <Route path="match-events" element={<MatchEvents />} />
        <Route path="standings" element={<LeagueStandings />} />
        <Route path="player-stats" element={<PlayerStatistics />} />
        <Route path="team-stats" element={<TeamStatistics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
