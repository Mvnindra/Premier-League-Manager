import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { reportsApi, statisticsApi } from '../api';
import { useApi } from '../hooks/useApi';
import { PageLoader, EmptyState, ErrorMsg } from '../components/ui';
import { BarChart2, Target, Award, Star } from 'lucide-react';

const TABS = [
  { key: 'scorers',  label: '⚽ Top Scorers',  icon: Target },
  { key: 'assists',  label: '🎯 Top Assists',   icon: Award  },
  { key: 'all',      label: '📊 All Players',   icon: BarChart2 },
];

function RatingDot({ rating }) {
  const r = parseFloat(rating) || 0;
  const color = r >= 8 ? 'text-pl-green' : r >= 6 ? 'text-yellow-400' : 'text-red-400';
  const bg    = r >= 8 ? 'bg-pl-green/15' : r >= 6 ? 'bg-yellow-400/15' : 'bg-red-500/15';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${bg} ${color}`}>
      <Star className="w-2.5 h-2.5" />{r.toFixed(2)}
    </span>
  );
}

export default function PlayerStatistics() {
  const [tab, setTab] = useState('scorers');

  const { data: scorers, loading: l1, error: e1 } = useApi(() => reportsApi.topScorers(20),  []);
  const { data: assists, loading: l2, error: e2 } = useApi(() => reportsApi.topAssists(20),  []);
  const { data: all,     loading: l3, error: e3 } = useApi(() => statisticsApi.allPlayers(), []);

  const loading = l1 || l2 || l3;
  const error   = e1 || e2 || e3;

  if (loading) return <PageLoader />;
  if (error)   return <ErrorMsg message={error} />;

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Top Scorer',  value: scorers?.[0]?.playerName || '—', sub: `${scorers?.[0]?.goals || 0} goals`  },
          { label: 'Top Assists', value: assists?.[0]?.playerName || '—', sub: `${assists?.[0]?.assists || 0} assists`},
          { label: 'Goals Recorded', value: all?.reduce((s, p) => s + (p.goals || 0), 0) || 0, sub: 'total this season' },
        ].map(c => (
          <div key={c.label} className="card p-4">
            <p className="text-text-muted text-xs uppercase tracking-wider mb-1">{c.label}</p>
            <p className="text-white font-black text-lg">{c.value}</p>
            <p className="text-pl-green text-xs">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-dark-700 rounded-2xl border border-dark-500 w-fit">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              tab === t.key ? 'bg-pl-green text-dark-900 shadow' : 'text-text-dim hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Scorers */}
      {tab === 'scorers' && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-500 flex items-center justify-between">
            <h3 className="text-white font-bold">Top Goal Scorers</h3>
            <span className="badge-green text-xs">2025/26 Season</span>
          </div>
          <table className="w-full">
            <thead><tr className="border-b border-dark-500">
              <th className="th w-12">Rank</th>
              <th className="th">Player</th>
              <th className="th">Club</th>
              <th className="th">Position</th>
              <th className="th text-center text-pl-green">Goals</th>
              <th className="th text-center">Assists</th>
              <th className="th text-center">Apps</th>
            </tr></thead>
            <tbody>
              {(scorers || []).map((p, i) => (
                <motion.tr key={p.playerId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.04 } }} className="tr">
                  <td className="td">
                    <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-black
                      ${i === 0 ? 'bg-pl-green text-dark-900' : i === 1 ? 'bg-gray-400 text-dark-900' : i === 2 ? 'bg-yellow-700 text-white' : 'text-text-muted'}`}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-pl-purple-mid flex items-center justify-center text-xs font-bold text-pl-green">{p.playerName?.[0]}</div>
                      <span className="font-semibold">{p.playerName}</span>
                    </div>
                  </td>
                  <td className="td text-text-dim">{p.teamName}</td>
                  <td className="td"><span className="badge-gray text-xs">{p.position}</span></td>
                  <td className="td text-center"><span className="text-pl-green font-black text-base">{p.goals}</span></td>
                  <td className="td text-center text-blue-400 font-semibold">{p.assists}</td>
                  <td className="td text-center text-text-dim">{p.matchesPlayed}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Assists */}
      {tab === 'assists' && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-500 flex items-center justify-between">
            <h3 className="text-white font-bold">Top Assist Providers</h3>
            <span className="badge-blue text-xs">2025/26 Season</span>
          </div>
          <table className="w-full">
            <thead><tr className="border-b border-dark-500">
              <th className="th w-12">Rank</th>
              <th className="th">Player</th>
              <th className="th">Club</th>
              <th className="th">Position</th>
              <th className="th text-center text-blue-400">Assists</th>
              <th className="th text-center">Goals</th>
              <th className="th text-center">Apps</th>
            </tr></thead>
            <tbody>
              {(assists || []).map((p, i) => (
                <motion.tr key={p.playerId} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0, transition: { delay: i * 0.04 } }} className="tr">
                  <td className="td">
                    <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-black
                      ${i === 0 ? 'bg-blue-500 text-white' : i === 1 ? 'bg-blue-800 text-white' : i === 2 ? 'bg-dark-400 text-white' : 'text-text-muted'}`}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-dark-500 flex items-center justify-center text-xs font-bold text-blue-400">{p.playerName?.[0]}</div>
                      <span className="font-semibold">{p.playerName}</span>
                    </div>
                  </td>
                  <td className="td text-text-dim">{p.teamName}</td>
                  <td className="td"><span className="badge-gray text-xs">{p.position}</span></td>
                  <td className="td text-center"><span className="text-blue-400 font-black text-base">{p.assists}</span></td>
                  <td className="td text-center text-pl-green font-semibold">{p.goals}</td>
                  <td className="td text-center text-text-dim">{p.matchesPlayed}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All players */}
      {tab === 'all' && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-500">
            <h3 className="text-white font-bold">All Player Statistics</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="border-b border-dark-500">
                <th className="th">Player</th>
                <th className="th">Club</th>
                <th className="th text-center">Apps</th>
                <th className="th text-center">Goals</th>
                <th className="th text-center">Assists</th>
                <th className="th text-center">YC</th>
                <th className="th text-center">RC</th>
                <th className="th text-center">Mins</th>
                <th className="th text-center">Rating</th>
              </tr></thead>
              <tbody>
                {(all || []).map((p, i) => (
                  <motion.tr key={p.playerId} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: i * 0.02 } }} className="tr">
                    <td className="td">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-pl-purple-mid flex items-center justify-center text-xs font-bold text-pl-green">{p.playerName?.[0]}</div>
                        <span className="font-semibold text-sm">{p.playerName}</span>
                      </div>
                    </td>
                    <td className="td text-text-dim text-xs">{p.teamName}</td>
                    <td className="td text-center text-text-dim">{p.matchesPlayed}</td>
                    <td className="td text-center"><span className="text-pl-green font-bold">{p.goals || 0}</span></td>
                    <td className="td text-center"><span className="text-blue-400 font-bold">{p.assists || 0}</span></td>
                    <td className="td text-center"><span className="text-yellow-400">{p.yellowCards || 0}</span></td>
                    <td className="td text-center"><span className="text-red-400">{p.redCards || 0}</span></td>
                    <td className="td text-center text-text-dim">{p.minutesPlayed}</td>
                    <td className="td text-center"><RatingDot rating={(6 + (p.goals||0)*0.35 + (p.assists||0)*0.25 + (p.matchesPlayed||0)*0.1 - (p.yellowCards||0)*0.2 - (p.redCards||0)*0.7).toFixed(2)} /></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
