import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const TITLES = {
  '/':             { title: 'Dashboard',        sub: 'Overview & live stats' },
  '/teams':        { title: 'Teams',            sub: 'Manage clubs and squads' },
  '/players':      { title: 'Players',          sub: 'Player profiles and stats' },
  '/managers':     { title: 'Managers',         sub: 'Club management' },
  '/stadiums':     { title: 'Stadiums',         sub: 'Venue information' },
  '/referees':     { title: 'Referees',         sub: 'Official match officials' },
  '/fixtures':     { title: 'Fixtures',         sub: 'Upcoming scheduled matches' },
  '/results':      { title: 'Match Results',    sub: 'Completed match scores' },
  '/match-events': { title: 'Match Events',     sub: 'Goals, cards, and events' },
  '/standings':    { title: 'League Standings', sub: 'Current league table' },
  '/player-stats': { title: 'Player Statistics','sub': 'Goals, assists, and ratings' },
  '/team-stats':   { title: 'Team Statistics',  sub: 'Team performance data' },
  '/reports':      { title: 'Reports',          sub: 'Charts and analytics' },
  '/settings':     { title: 'Settings',         sub: 'System configuration' },
};

export default function TopBar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const info = TITLES[pathname] || { title: 'Premier League', sub: '' };

  return (
    <header className="h-16 bg-dark-800 border-b border-dark-500 flex items-center justify-between px-6">
      <div>
        <h1 className="text-white font-bold text-lg leading-tight">{info.title}</h1>
        {info.sub && <p className="text-text-muted text-xs">{info.sub}</p>}
      </div>

      <div className="flex items-center gap-3">
        <button className="relative w-9 h-9 rounded-xl bg-dark-600 border border-dark-400
                           flex items-center justify-center hover:border-dark-300 transition-colors">
          <Bell className="w-4 h-4 text-gray-400" />
        </button>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-dark-600 rounded-xl border border-dark-400">
          <div className="w-6 h-6 rounded-full bg-pl-purple-mid flex items-center justify-center text-xs font-bold text-pl-green uppercase">
            {user?.username?.[0] || 'U'}
          </div>
          <span className="text-sm text-white font-medium">{user?.username}</span>
          <span className="text-[10px] badge-green">{user?.role}</span>
        </div>
      </div>
    </header>
  );
}
