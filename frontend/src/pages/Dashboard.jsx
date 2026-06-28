import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, Trophy, Calendar, Target, TrendingUp } from 'lucide-react';
import { reportsApi } from '../api';
import { StatCard, PageLoader, Badge, ScoreBadge, ErrorMsg } from '../components/ui';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import TeamLogo from '../components/common/TeamLogo';

const CARD_VARIANTS = {
  hidden:  { opacity: 0, y: 20 },
  visible: i => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.3 } })
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-600 border border-dark-400 rounded-xl p-3 text-sm">
      <p className="text-white font-semibold mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const [summary,   setSummary]   = useState(null);
  const [table,     setTable]     = useState([]);
  const [scorers,   setScorers]   = useState([]);
  const [assists,   setAssists]   = useState([]);
  const [results,   setResults]   = useState([]);
  const [fixtures,  setFixtures]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [s, t, sc, as, r, f] = await Promise.all([
          reportsApi.dashboard(),
          reportsApi.leagueTable(),
          reportsApi.topScorers(5),
          reportsApi.topAssists(5),
          reportsApi.results(5),
          reportsApi.fixtures(),
        ]);
        setSummary(s); setTable(t); setScorers(sc);
        setAssists(as); setResults(r);
        setFixtures(f.slice(0, 5));
      } catch (e) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <PageLoader />;
  if (error)   return <ErrorMsg message={error} />;

  const statsCards = [
    { icon: Shield,    label: 'Total Teams',       value: summary?.totalTeams,          color: 'purple' },
    { icon: Users,     label: 'Total Players',     value: summary?.totalPlayers,        color: 'blue' },
    { icon: Trophy,    label: 'Matches Played',    value: summary?.matchesPlayed,       color: 'green' },
    { icon: Calendar,  label: 'Upcoming Fixtures', value: summary?.upcomingFixtures,    color: 'yellow' },
    { icon: Target,    label: 'Total Goals',       value: summary?.totalGoals,          color: 'red' },
    { icon: TrendingUp,label: 'Avg Goals / Match', value: summary?.averageGoalsPerMatch,color: 'green' },
  ];

  // Build chart data from top 10 of league table
  const chartData = table.slice(0, 8).map(t => ({
    name: t.shortName || t.teamName?.split(' ')[0],
    GF: t.goalsFor,
    GA: t.goalsAgainst,
    Pts: t.points,
  }));
  
console.log(JSON.stringify(table[0], null, 2));

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statsCards.map((c, i) => (
          <motion.div key={c.label} custom={i} variants={CARD_VARIANTS} initial="hidden" animate="visible">
            <StatCard {...c} />
          </motion.div>
        ))}
      </div>

      {/* League Table + Top Scorers */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* League table */}
        <div className="xl:col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-dark-500 flex items-center justify-between">
            <h3 className="text-white font-bold">League Table</h3>
            <span className="badge-purple text-xs">2025/26</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-500">
                  <th className="th w-8">#</th>
                  <th className="th">Club</th>
                  <th className="th text-center">P</th>
                  <th className="th text-center">W</th>
                  <th className="th text-center">D</th>
                  <th className="th text-center">L</th>
                  <th className="th text-center">GD</th>
                  <th className="th text-center font-bold text-pl-green">Pts</th>
                </tr>
              </thead>
              <tbody>
                {table.map(row => (
                  <tr key={row.teamId} className="tr">
                    <td className="td text-text-muted">{row.leaguePosition}</td>
                    <td className="td">
  <div className="flex items-center gap-3">

    <TeamLogo
      logo={row.logoUrl}
      team={row.teamName}
      size={28}
    />

    <span className="font-semibold text-white">
      {row.teamName}
    </span>

  </div>
</td>
                    <td className="td text-center text-text-dim">{row.played}</td>
                    <td className="td text-center text-pl-green">{row.wins}</td>
                    <td className="td text-center text-text-dim">{row.draws}</td>
                    <td className="td text-center text-red-400">{row.losses}</td>
                    <td className={`td text-center ${row.goalDifference > 0 ? 'text-pl-green' : row.goalDifference < 0 ? 'text-red-400' : 'text-text-dim'}`}>
                      {row.goalDifference > 0 ? '+' : ''}{row.goalDifference}
                    </td>
                    <td className="td text-center font-black text-pl-green">{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top scorers + assists */}
        <div className="space-y-4">
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-dark-500">
              <h3 className="text-white font-bold text-sm">⚽ Top Scorers</h3>
            </div>
            <div className="divide-y divide-dark-500">
              {scorers.map((p, i) => (
                <div key={p.playerId} className="flex items-center gap-3 px-5 py-3">
                  <span className="text-text-muted text-xs w-4">{i + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-pl-purple-mid flex items-center justify-center text-xs font-bold text-pl-green">
                    {p.playerName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold truncate">{p.playerName}</p>
                    <p className="text-text-muted text-[10px] truncate">{p.teamName}</p>
                  </div>
                  <span className="text-pl-green font-black text-sm">{p.goals}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-dark-500">
              <h3 className="text-white font-bold text-sm">🎯 Top Assists</h3>
            </div>
            <div className="divide-y divide-dark-500">
              {assists.map((p, i) => (
                <div key={p.playerId} className="flex items-center gap-3 px-5 py-3">
                  <span className="text-text-muted text-xs w-4">{i + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-dark-500 flex items-center justify-center text-xs font-bold text-blue-400">
                    {p.playerName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-xs font-semibold truncate">{p.playerName}</p>
                    <p className="text-text-muted text-[10px] truncate">{p.teamName}</p>
                  </div>
                  <span className="text-blue-400 font-black text-sm">{p.assists}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Goals chart + Recent Results + Upcoming */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Goals chart */}
        <div className="xl:col-span-3 card p-6 min-h-[340px]">

    <h3 className="text-white font-bold mb-6">
        Goals For / Against by Club
    </h3>

    <div className="h-[360px]">

        <ResponsiveContainer width="100%" height="100%">

            <BarChart data={chartData} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d5e" />
                <XAxis
                    dataKey="name"
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    tick={{ fill: '#6b7280', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="GF" name="Goals For" fill="#00FF87" radius={[4,4,0,0]} />
                <Bar dataKey="GA" name="Goals Against" fill="#6b0077" radius={[4,4,0,0]} />
            </BarChart>

        </ResponsiveContainer>

    </div>

</div>

        {/* Recent results + upcoming */}
        <div className="xl:col-span-2 space-y-4">
          <div className="card overflow-hidden">
            <div className="px-5 py-3 border-b border-dark-500">
              <h3 className="text-white font-bold text-sm">Recent Results</h3>
            </div>
            <div className="divide-y divide-dark-500">
              {results.slice(0, 4).map(m => (
                <div key={m.matchId} className="px-5 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-text-muted truncate w-24">{m.homeTeam}</span>
                  <ScoreBadge home={m.homeGoals} away={m.awayGoals} status={m.status} />
                  <span className="text-xs text-text-muted truncate w-24 text-right">{m.awayTeam}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="px-5 py-3 border-b border-dark-500">
              <h3 className="text-white font-bold text-sm">Upcoming Fixtures</h3>
            </div>
            <div className="divide-y divide-dark-500">
              {fixtures.slice(0, 4).map(m => (
                <div key={m.matchId} className="px-5 py-2.5">
                  <p className="text-xs text-text-muted mb-1">{m.matchDate?.split('T')[0]} · {m.matchTime}</p>
                  <p className="text-white text-xs font-semibold">{m.homeTeam} <span className="text-text-muted">vs</span> {m.awayTeam}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
