import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Shield, Users, UserCog, Building2, Flag,
  Calendar, Trophy, Zap, ListOrdered, BarChart2, PieChart,
  FileBarChart, Settings, LogOut, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { group: 'MAIN',
    items: [
      { to: '/',            label: 'Dashboard',        icon: LayoutDashboard },
      { to: '/teams',       label: 'Teams',            icon: Shield },
      { to: '/players',     label: 'Players',          icon: Users },
      { to: '/managers',    label: 'Managers',         icon: UserCog },
      { to: '/stadiums',    label: 'Stadiums',         icon: Building2 },
      { to: '/referees',    label: 'Referees',         icon: Flag },
    ]},
  { group: 'MATCHES',
    items: [
      { to: '/fixtures',     label: 'Fixtures',        icon: Calendar },
      { to: '/results',      label: 'Match Results',   icon: Trophy },
      { to: '/match-events', label: 'Match Events',    icon: Zap },
    ]},
  { group: 'STANDINGS & STATS',
    items: [
      { to: '/standings',    label: 'League Standings',icon: ListOrdered },
      { to: '/player-stats', label: 'Player Stats',    icon: BarChart2 },
      { to: '/team-stats',   label: 'Team Stats',      icon: PieChart },
    ]},
  { group: 'ANALYTICS',
    items: [
      { to: '/reports',   label: 'Reports',     icon: FileBarChart },
      { to: '/settings',  label: 'Settings',    icon: Settings },
    ]},
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
    isActive
      ? 'bg-pl-green/15 text-pl-green'
      : 'text-gray-400 hover:text-white hover:bg-dark-500'
  }`;

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <motion.aside
      initial={{ x: -260 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="fixed left-0 top-0 h-screen w-64 bg-dark-800 border-r border-dark-500
                 flex flex-col z-30 overflow-y-auto"
    >
      {/* Logo */}
      <div className="px-5 py-5 border-b border-dark-500 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center overflow-hidden shadow-md shrink-0">
             <img
                  src="/logos/premier-league.png"
                  alt="Premier League"
                  className="w-10 h-10 object-contain"
             />
          </div>
          <div>
            <p className="text-white font-extrabold text-base leading-tight">
    PREMIER LEAGUE
</p>

<p className="text-text-muted text-xs tracking-wide">
    Management System
</p>
          </div>
        </div>
      </div>

      {/* User badge */}
      <div className="px-4 py-3 border-b border-dark-500 shrink-0">
        <div className="flex items-center gap-2 px-3 py-2 bg-dark-600 rounded-xl">
          <div className="w-7 h-7 rounded-full bg-pl-purple-mid flex items-center justify-center text-xs font-bold text-pl-green uppercase">
            {user?.username?.[0] || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-xs font-semibold truncate">{user?.username}</p>
            <p className="text-text-muted text-[10px]">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {NAV.map(({ group, items }) => (
          <div key={group}>
            <p className="text-[10px] font-bold text-dark-300 tracking-widest px-3 mb-1.5">{group}</p>
            <div className="space-y-0.5">
              {items.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end={to === '/'} className={linkClass}>
                  {({ isActive }) => (
                    <>
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-pl-green' : 'text-gray-500 group-hover:text-gray-300'}`} />
                      <span className="flex-1">{label}</span>
                      {isActive && <ChevronRight className="w-3 h-3 text-pl-green" />}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-dark-500 shrink-0">
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                     text-red-400 hover:bg-red-500/10 transition-all duration-150">
          <LogOut className="w-4 h-4" />
          Log out
        </button>
      </div>
    </motion.aside>
  );
}
