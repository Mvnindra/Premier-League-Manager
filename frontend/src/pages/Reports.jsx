import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { reportsApi, leagueApi } from '../api';
import { useApi } from '../hooks/useApi';
import { PageLoader, ErrorMsg, StatCard } from '../components/ui';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import { Trophy, Users, Target, Calculator, TrendingUp, Crown, Calendar } from 'lucide-react';

const COLORS = ['#00FF87', '#6b0077', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#f97316'];

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-600 border border-dark-400 rounded-xl px-3 py-2 text-xs">
      <p className="text-white font-bold">{payload[0].name}</p>
      <p style={{ color: payload[0].payload.fill }}>{payload[0].value} goals</p>
    </div>
  );
};

const BarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-dark-600 border border-dark-400 rounded-xl px-3 py-2 text-xs">
      <p className="text-white font-bold mb-1">{label}</p>
      {payload.map(p => <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

function FunctionCard({ title, icon: Icon, children, loading }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-4 h-4 text-pl-green" />
        <h3 className="text-white font-bold text-sm">{title}</h3>
      </div>
      {loading ? <div className="h-8 bg-dark-500 animate-pulse rounded-lg" /> : children}
    </div>
  );
}

export default function Reports() {
  const leaguesState = useApi(leagueApi.getAll);

const leagues = Array.isArray(leaguesState.data)
    ? leaguesState.data
    : [];

  const summaryState = useApi(reportsApi.dashboard);
const scorersState = useApi(() => reportsApi.topScorers(10));
const assistsState = useApi(() => reportsApi.topAssists(10));

const summary = summaryState.data || {};

const scorers = Array.isArray(scorersState.data)
    ? scorersState.data
    : [];

const assists = Array.isArray(assistsState.data)
    ? assistsState.data
    : [];

const l1 = summaryState.loading;
const e1 = summaryState.error;
const l2 = scorersState.loading;
const l3 = assistsState.loading;

  // Function calls state
  const [leagueId, setLeagueId] = useState('');
  const [fnResults, setFnResults] = useState({});
  const [fnLoading, setFnLoading] = useState({});
  const [calcForm, setCalcForm] = useState({ wins: '', draws: '', goalsFor: '', goalsAgainst: '' });
  const [calcResult, setCalcResult] = useState({});

  useEffect(() => {
    if (Array.isArray(leagues) && leagues.length > 0 && !leagueId) setLeagueId(String(leagues[0].leagueId));
  }, [leagues]);

  useEffect(() => {
    if (!leagueId) return;
    const run = async () => {
      setFnLoading({ topScorer: true, leagueLeader: true });
      try {
        const [ts, ll] = await Promise.all([
          reportsApi.topScorerFn(leagueId),
          reportsApi.leagueLeaderFn(leagueId),
        ]);
        setFnResults({ topScorer: ts.topScorer, leagueLeader: ll.leagueLeader });
      } catch (e) {}
      finally { setFnLoading({}); }
    };
    run();
  }, [leagueId]);

  const handleCalcPoints = async () => {
    const { wins, draws } = calcForm;
    if (!wins && !draws) return;
    try {
      const r = await reportsApi.calculatePoints(wins || 0, draws || 0);
      setCalcResult(prev => ({ ...prev, points: r.points }));
    } catch (e) {}
  };

  const handleGoalDiff = async () => {
    const { goalsFor, goalsAgainst } = calcForm;
    if (!goalsFor && !goalsAgainst) return;
    try {
      const r = await reportsApi.goalDifference(goalsFor || 0, goalsAgainst || 0);
      setCalcResult(prev => ({ ...prev, gd: r.goalDifference }));
    } catch (e) {}
  };

  // Pie data: goals by team from scorers
  const teamGoals = (scorers || []).reduce((acc, p) => {
    if (!acc[p.teamName]) acc[p.teamName] = 0;
    acc[p.teamName] += p.goals;
    return acc;
  }, {});
  const pieData = Object.entries(teamGoals).map(([name, value]) => ({ name, value }));

  // Bar data: top 8 scorers
  const topBarData = (scorers || []).slice(0, 8).map(p => ({
    name: p.playerName?.split(' ').pop(),
    Goals: p.goals, Assists: p.assists,
  }));

  if (l1) return <PageLoader />;
  if (e1) return <ErrorMsg message={e1} />;

  return (
    <div className="space-y-6">
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { icon: Users,      label: 'Teams',             value: summary?.totalTeams,          color: 'purple' },
          { icon: Target,     label: 'Players',           value: summary?.totalPlayers,        color: 'blue' },
          { icon: Trophy,     label: 'Matches Played',    value: summary?.matchesPlayed,       color: 'green' },
          { icon: Calendar,   label: 'Upcoming',          value: summary?.upcomingFixtures,    color: 'yellow' },
          { icon: Target,     label: 'Total Goals',       value: summary?.totalGoals,          color: 'red' },
          { icon: TrendingUp, label: 'Avg Goals',         value: summary?.averageGoalsPerMatch,color: 'green' },
        ].map((c, i) => <StatCard key={i} {...c} />)}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Bar chart */}
        <div className="lg:col-span-3 card p-5">
          <h3 className="text-white font-bold mb-4">Top 8 Players — Goals & Assists</h3>
          {l2 ? <div className="h-48 bg-dark-700 animate-pulse rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topBarData} barGap={3}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d2d5e" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<BarTooltip />} />
                <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 11 }} />
                <Bar dataKey="Goals"   fill="#00FF87" radius={[4,4,0,0]} />
                <Bar dataKey="Assists" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        <div className="lg:col-span-2 card p-5">
          <h3 className="text-white font-bold mb-4">Goals by Club</h3>
          {l2 ? <div className="h-48 bg-dark-700 animate-pulse rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="grid grid-cols-2 gap-1 mt-2">
            {pieData.slice(0, 6).map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[10px] text-text-muted">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="truncate">{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PL/SQL Function calls */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-white font-bold">Live Oracle Function Results</h2>
          <div className="flex-1 h-px bg-dark-500" />
          <select className="form-select w-52 text-sm py-1.5" value={leagueId} onChange={e => setLeagueId(e.target.value)}>
            {leagues.map(l => <option key={l.leagueId} value={l.leagueId}>{l.leagueName}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* top_scorer() */}
          <FunctionCard title="top_scorer()" icon={Trophy} loading={fnLoading.topScorer}>
            <p className="text-pl-green font-bold text-sm leading-snug">{fnResults.topScorer || '—'}</p>
            <p className="text-text-muted text-[10px] mt-2 font-mono">Oracle function</p>
          </FunctionCard>

          {/* league_leader() */}
          <FunctionCard title="league_leader()" icon={Crown} loading={fnLoading.leagueLeader}>
            <p className="text-pl-green font-black text-xl">{fnResults.leagueLeader || '—'}</p>
            <p className="text-text-muted text-[10px] mt-2 font-mono">Oracle function</p>
          </FunctionCard>

          {/* calculate_points() */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Calculator className="w-4 h-4 text-pl-green" />
              <h3 className="text-white font-bold text-sm">calculate_points()</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="text-[10px] text-text-muted block mb-1">Wins</label>
                <input type="number" className="form-input py-1.5 text-sm" min={0} value={calcForm.wins}
                  onChange={e => setCalcForm(f => ({ ...f, wins: e.target.value }))} />
              </div>
              <div>
                <label className="text-[10px] text-text-muted block mb-1">Draws</label>
                <input type="number" className="form-input py-1.5 text-sm" min={0} value={calcForm.draws}
                  onChange={e => setCalcForm(f => ({ ...f, draws: e.target.value }))} />
              </div>
            </div>
            <button className="btn-secondary w-full text-xs py-1.5" onClick={handleCalcPoints}>Calculate</button>
            {calcResult.points !== undefined && (
              <p className="mt-2 text-center text-pl-green font-black text-2xl">{calcResult.points} <span className="text-xs text-text-muted font-normal">pts</span></p>
            )}
          </div>

          {/* goal_difference() */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-pl-green" />
              <h3 className="text-white font-bold text-sm">goal_difference()</h3>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="text-[10px] text-text-muted block mb-1">Goals For</label>
                <input type="number" className="form-input py-1.5 text-sm" min={0} value={calcForm.goalsFor}
                  onChange={e => setCalcForm(f => ({ ...f, goalsFor: e.target.value }))} />
              </div>
              <div>
                <label className="text-[10px] text-text-muted block mb-1">Goals Against</label>
                <input type="number" className="form-input py-1.5 text-sm" min={0} value={calcForm.goalsAgainst}
                  onChange={e => setCalcForm(f => ({ ...f, goalsAgainst: e.target.value }))} />
              </div>
            </div>
            <button className="btn-secondary w-full text-xs py-1.5" onClick={handleGoalDiff}>Calculate</button>
            {calcResult.gd !== undefined && (
              <p className={`mt-2 text-center font-black text-2xl ${calcResult.gd >= 0 ? 'text-pl-green' : 'text-red-400'}`}>
                {calcResult.gd > 0 ? '+' : ''}{calcResult.gd} <span className="text-xs text-text-muted font-normal">GD</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


