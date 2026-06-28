import { useState } from 'react';
import { motion } from 'framer-motion';
import { statisticsApi } from '../api';
import { useApi } from '../hooks/useApi';
import { PageLoader, EmptyState, ErrorMsg } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, Cell } from 'recharts';
import TeamLogo from '../components/common/TeamLogo';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-600 border border-dark-400 rounded-xl p-3 text-xs space-y-1">
      <p className="text-white font-bold mb-1">{label}</p>
      {payload.map(p => <p key={p.dataKey} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  );
};

function WinBar({ wins, draws, losses }) {
  const total = wins + draws + losses || 1;
  const w = (wins / total) * 100, d = (draws / total) * 100, l = (losses / total) * 100;
  return (
    <div className="flex rounded-full overflow-hidden h-2.5 w-28 bg-dark-500">
      <div className="bg-pl-green transition-all" style={{ width: `${w}%` }} title={`${wins}W`} />
      <div className="bg-yellow-400 transition-all" style={{ width: `${d}%` }} title={`${draws}D`} />
      <div className="bg-red-500 transition-all" style={{ width: `${l}%` }} title={`${losses}L`} />
    </div>
  );
}

export default function TeamStatistics() {

    const apiState = useApi(statisticsApi.allTeams);

    console.log(apiState);

    const stats =
        Array.isArray(apiState.data)
            ? apiState.data
            : Array.isArray(apiState.data?.data)
                ? apiState.data.data
                : [];
    
    console.log(JSON.stringify(stats[0], null, 2));

    if (stats.length > 0) {
      console.log(Object.keys(stats[0]));
}

    const loading = apiState.loading;
    const error = apiState.error;

    const [sort, setSort] = useState({
        key: 'points',
        dir: 'desc'
    });

  const sorted = [...stats].sort((a, b) => {
    const v = sort.dir === 'asc' ? 1 : -1;
    return (a[sort.key] > b[sort.key] ? 1 : -1) * v;
  });

  const toggleSort = key => setSort(s => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' }));
  const SortTh = ({ label, k }) => (
    <th className={`th cursor-pointer select-none hover:text-white ${sort.key === k ? 'text-pl-green' : ''}`}
      onClick={() => toggleSort(k)}>
      {label} {sort.key === k ? (sort.dir === 'desc' ? '↓' : '↑') : ''}
    </th>
  );

  // Chart data — top 8 by points
  const top8 = [...stats].sort((a, b) => b.points - a.points).slice(0, 8);
  const chartData = top8.map(t => ({
    name: t.shortName || t.teamName?.split(' ').pop(),
    GF: t.goalsFor, GA: t.goalsAgainst, Pts: t.points,
  }));

  if (loading) return <PageLoader />;
  if (error)   return <ErrorMsg message={error} />;

  return (
    <div className="space-y-6">
      {/* Overview bar charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h3 className="text-white font-bold mb-4">Goals For & Against (Top 8)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d2d5e" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 11 }} />
              <Bar dataKey="GF" name="Goals For"     fill="#00FF87" radius={[4,4,0,0]} />
              <Bar dataKey="GA" name="Goals Against" fill="#6b0077" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h3 className="text-white font-bold mb-4">Points Table (Top 8)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2d2d5e" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false} width={60} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Pts" name="Points" radius={[0,4,4,0]}>
                {chartData.map((_, i) => <Cell key={i} fill={i === 0 ? '#00FF87' : `rgba(0,255,135,${0.85 - i * 0.09})`} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-500 flex items-center justify-between">
          <h3 className="text-white font-bold">Team Performance Table</h3>
          <span className="text-text-muted text-xs">{stats.length} teams · click headers to sort</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-500">
                <th className="th">Club</th>
                <SortTh label="P"  k="played" />
                <SortTh label="W"  k="wins" />
                <SortTh label="D"  k="draws" />
                <SortTh label="L"  k="losses" />
                <SortTh label="GF" k="goalsFor" />
                <SortTh label="GA" k="goalsAgainst" />
                <SortTh label="GD" k="goalDifference" />
                <th className="th">Form</th>
                <SortTh label="Pts" k="points" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((t, i) => (
                <motion.tr key={t.teamId} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: i * 0.03 } }} className="tr">
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <TeamLogo
    logo={t.logoUrl}
    team={t.teamName}
    size={30}
/>
                      <div>
                        <p className="font-semibold text-white">{t.teamName}</p>
                        <p className="text-text-muted text-[10px]">{t.shortName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="td text-center text-text-dim">{t.played}</td>
                  <td className="td text-center text-pl-green font-semibold">{t.wins}</td>
                  <td className="td text-center text-text-dim">{t.draws}</td>
                  <td className="td text-center text-red-400">{t.losses}</td>
                  <td className="td text-center">{t.goalsFor}</td>
                  <td className="td text-center">{t.goalsAgainst}</td>
                  <td className="td text-center">
                    <span className={t.goalDifference > 0 ? 'text-pl-green' : t.goalDifference < 0 ? 'text-red-400' : 'text-text-dim'}>
                      {t.goalDifference > 0 ? '+' : ''}{t.goalDifference}
                    </span>
                  </td>
                  <td className="td"><WinBar wins={t.wins} draws={t.draws} losses={t.losses} /></td>
                  <td className="td text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-pl-green/15 text-pl-green font-black text-sm">
                      {t.points}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
