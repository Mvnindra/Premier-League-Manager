import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Loader2, ListOrdered } from 'lucide-react';
import { standingsApi, leagueApi } from '../api';
import { useApi } from '../hooks/useApi';
import { PageLoader, EmptyState, ErrorMsg, Toast, SectionHeader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import TeamLogo from '../components/common/TeamLogo';

const ZONE_COLORS = {
  champions:  'border-l-pl-green',
  europa:     'border-l-blue-400',
  conference: 'border-l-yellow-400',
  relegation: 'border-l-red-500',
};

function getZone(pos, total) {
  if (pos <= 4)          return 'champions';
  if (pos <= 6)          return 'europa';
  if (pos <= 7)          return 'conference';
  if (pos > total - 3)   return 'relegation';
  return null;
}

function GDCell({ value }) {
  if (value > 0) return <span className="text-pl-green font-semibold">+{value}</span>;
  if (value < 0) return <span className="text-red-400 font-semibold">{value}</span>;
  return <span className="text-text-dim">0</span>;
}

function FormBar({ wins, draws, losses }) {
  const total = wins + draws + losses;
  if (!total) return <span className="text-text-muted text-xs">—</span>;
  const wPct = (wins / total) * 100, dPct = (draws / total) * 100, lPct = (losses / total) * 100;
  return (
    <div className="flex rounded-full overflow-hidden h-2 w-20" title={`W${wins} D${draws} L${losses}`}>
      <div className="bg-pl-green"    style={{ width: `${wPct}%` }} />
      <div className="bg-yellow-400"  style={{ width: `${dPct}%` }} />
      <div className="bg-red-500"     style={{ width: `${lPct}%` }} />
    </div>
  );
}

export default function LeagueStandings() {
  const { isAdmin } = useAuth();
  const leaguesState = useApi(leagueApi.getAll);

const leagues = Array.isArray(leaguesState.data)
  ? leaguesState.data
  : [];

const [leagueId, setLeagueId] = useState('');
const [recalcing, setRecalcing] = useState(false);
const [toast, setToast] = useState(null);

const standingsState = useApi(
  () =>
    leagueId
      ? standingsApi.getByLeague(leagueId)
      : standingsApi.getAll(),
  [leagueId]
);

const standings = Array.isArray(standingsState.data)
  ? standingsState.data
  : [];

const loading = standingsState.loading;
const error = standingsState.error;
const refetch = standingsState.refetch;

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3500); };

  const handleRecalculate = async () => {
    if (!leagueId) return showToast('Select a league first.', 'error');
    setRecalcing(true);
    try { await standingsApi.recalculate(leagueId); await refetch(); showToast('Standings recalculated!'); }
    catch (e) { showToast(e.message, 'error'); }
    finally { setRecalcing(false); }
  };

  const total = standings.length;

  if (loading) return <PageLoader />;

  console.table(standings);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 flex-wrap">
        <SectionHeader title="League Standings" />
        <div className="ml-auto flex items-center gap-3">
          <select className="form-select w-52 text-sm py-2" value={leagueId} onChange={e => setLeagueId(e.target.value)}>
            <option value="">All leagues</option>
            {leagues.map(l => <option key={l.leagueId} value={l.leagueId}>{l.leagueName} ({l.season})</option>)}
          </select>
          {isAdmin && (
            <button className="btn-secondary" onClick={handleRecalculate} disabled={recalcing}>
              <RefreshCw className={`w-4 h-4 ${recalcing ? 'animate-spin' : ''}`} />
              Recalculate
            </button>
          )}
        </div>
      </div>

      {error && <ErrorMsg message={error} />}

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-text-muted">
        {[['bg-pl-green',   'Champions League'],
          ['bg-blue-400',   'Europa League'],
          ['bg-yellow-400', 'Conference League'],
          ['bg-red-500',    'Relegation']].map(([cls, label]) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${cls}`} />{label}
          </div>
        ))}
      </div>

      {standings.length === 0 ? (
        <div className="card"><EmptyState message="No standings available." icon={ListOrdered} /></div>
      ) : (
        <div className="card overflow-hidden">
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
                  <th className="th text-center">GF</th>
                  <th className="th text-center">GA</th>
                  <th className="th text-center">GD</th>
                  <th className="th text-center">Form</th>
                  <th className="th text-center text-pl-green font-bold">Pts</th>
                </tr>
              </thead>
              <tbody>
                {standings.map(row => {
                  const zone = getZone(row.position, total);
                  return (
                    <motion.tr key={row.teamId}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { delay: row.position * 0.04 } }}
                      className={`tr border-l-4 ${zone ? ZONE_COLORS[zone] : 'border-l-transparent'}`}>
                      <td className="td">
                        <span className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-bold
                          ${row.position === 1 ? 'bg-pl-green text-dark-900' : 'text-text-muted'}`}>
                          {row.position}
                        </span>
                      </td>
                      <td className="td">
                        <div className="flex items-center gap-3">

                              <TeamLogo
                                  logo={row.logoUrl}
                                  team={row.teamName}
                                  size={30}
                              />

                              <div>
                                  <p className="text-white font-semibold">
                                      {row.teamName}
                                  </p>

                                  <p className="text-text-muted text-[10px]">
                                      {row.shortName}
                                  </p>
                              </div>

                          </div>
                      </td>
                      <td className="td text-center text-text-dim">{row.played}</td>
                      <td className="td text-center text-pl-green font-semibold">{row.wins}</td>
                      <td className="td text-center text-text-dim">{row.draws}</td>
                      <td className="td text-center text-red-400">{row.losses}</td>
                      <td className="td text-center text-text-dim">{row.goalsFor}</td>
                      <td className="td text-center text-text-dim">{row.goalsAgainst}</td>
                      <td className="td text-center"><GDCell value={row.goalDifference} /></td>
                      <td className="td"><FormBar wins={row.wins} draws={row.draws} losses={row.losses} /></td>
                      <td className="td text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-pl-green/15 text-pl-green font-black text-sm">
                          {row.points}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
