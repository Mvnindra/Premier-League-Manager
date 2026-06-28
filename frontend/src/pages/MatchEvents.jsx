import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Loader2, Zap } from 'lucide-react';
import { matchEventApi, matchApi, teamApi, playerApi } from '../api';
import { useApi } from '../hooks/useApi';
import { Modal, ConfirmModal, PageLoader, EmptyState, ErrorMsg, FormField, Toast, Badge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import TeamLogo from '../components/common/TeamLogo';

const EVENT_ICONS = {
  'Goal':        '⚽',
  'Assist':      '🎯',
  'Yellow Card': '🟨',
  'Red Card':    '🟥',
  'Substitution':'🔄',
};
const EVENT_TYPES = Object.keys(EVENT_ICONS);
const EVENT_COLORS = {
  'Goal':        'border-l-pl-green text-pl-green',
  'Assist':      'border-l-blue-400 text-blue-400',
  'Yellow Card': 'border-l-yellow-400 text-yellow-400',
  'Red Card':    'border-l-red-500 text-red-400',
  'Substitution':'border-l-gray-400 text-gray-400',
};

function AddEventForm({ values, onChange, match, teams, allPlayers }) {
  const matchTeamIds = match ? [match.homeTeamId, match.awayTeamId] : [];
  const filteredTeams = teams.filter(t => matchTeamIds.includes(t.teamId));
  const teamPlayers   = allPlayers.filter(p => String(p.teamId) === String(values.teamId));

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Event Type" required>
          <div className="grid grid-cols-3 gap-2">
            {EVENT_TYPES.map(et => (
              <label key={et} className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer transition-all text-sm
                ${values.eventType === et ? 'border-pl-green bg-pl-green/10 text-pl-green' : 'border-dark-400 text-text-dim hover:border-dark-300'}`}>
                <input type="radio" className="sr-only" name="eventType" value={et} onChange={onChange} />
                {EVENT_ICONS[et]} {et}
              </label>
            ))}
          </div>
        </FormField>
      </div>
      <FormField label="Team" required>
        <select name="teamId" className="form-select" value={values.teamId || ''} onChange={onChange}>
          <option value="">Select team</option>
          {filteredTeams.map(t => <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
      </FormField>
      <FormField label="Minute" required>
        <input name="eventMinute" type="number" className="form-input" min={1} max={120}
          value={values.eventMinute || ''} onChange={onChange} placeholder="1–120" />
      </FormField>
      <FormField label="Player" required>
        <select name="playerId" className="form-select" value={values.playerId || ''} onChange={onChange}>
          <option value="">Select player</option>
          {teamPlayers.map(p => <option key={p.playerId} value={p.playerId}>#{p.jerseyNumber} {p.playerName}</option>)}
        </select>
      </FormField>
      {values.eventType === 'Goal' && (
        <FormField label="Assist Player (optional)">
          <select name="assistPlayerId" className="form-select" value={values.assistPlayerId || ''} onChange={onChange}>
            <option value="">No assist</option>
            {teamPlayers.filter(p => String(p.playerId) !== String(values.playerId))
              .map(p => <option key={p.playerId} value={p.playerId}>#{p.jerseyNumber} {p.playerName}</option>)}
          </select>
        </FormField>
      )}
    </div>
  );
}

export default function MatchEvents() {
  const { isAdmin } = useAuth();
  const matchesState = useApi(matchApi.getAll);
  const teamsState = useApi(teamApi.getAll);
  const playersState = useApi(playerApi.getAll);

const allMatches = Array.isArray(matchesState.data)
  ? matchesState.data
  : [];

const teams = Array.isArray(teamsState.data)
  ? teamsState.data
  : [];

const allPlayers = Array.isArray(playersState.data)
  ? playersState.data
  : [];

  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [modal,  setModal]  = useState(null);
  const [active, setActive] = useState(null);
  const [form,   setForm]   = useState({ teamId: '', playerId: '', assistPlayerId: '', eventType: 'Goal', eventMinute: '' });
  const [saving, setSaving] = useState(false);
  const [toast,  setToast]  = useState(null);

const eventsState = useApi(
  () =>
    selectedMatchId
      ? matchEventApi.getByMatch(selectedMatchId)
      : Promise.resolve([]),
  [selectedMatchId]
);

const events = Array.isArray(eventsState.data)
  ? eventsState.data
  : [];

const loading = eventsState.loading;
const error = eventsState.error;
const refetch = eventsState.refetch;

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3500); };
  const handleChange = useCallback(e => setForm(f => ({ ...f, [e.target.name]: e.target.value })), []);

  const selectedMatch = allMatches.find(m => String(m.matchId) === String(selectedMatchId));

  const handleSave = async () => {
    setSaving(true);
    try {
      await matchEventApi.create({
        matchId: selectedMatchId,
        teamId: form.teamId,
        playerId: form.playerId,
        assistPlayerId: form.assistPlayerId || null,
        eventType: form.eventType,
        eventMinute: form.eventMinute,
      });
      await refetch(); setModal(null);
      setForm({ teamId: '', playerId: '', assistPlayerId: '', eventType: 'Goal', eventMinute: '' });
      showToast('Event recorded!');
    } catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try { await matchEventApi.remove(active.eventId); await refetch(); setModal(null); showToast('Event removed.'); }
    catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  // Score from events
  const homeGoals = events.filter(e => e.eventType === 'Goal' && String(e.teamId) === String(selectedMatch?.homeTeamId)).length;
  const awayGoals = events.filter(e => e.eventType === 'Goal' && String(e.teamId) === String(selectedMatch?.awayTeamId)).length;

  return (
    <div className="space-y-5">
      {/* Match selector */}
      <div className="card p-5">
        <label className="block text-xs font-semibold text-text-dim uppercase tracking-wider mb-2">Select Match</label>
        <select className="form-select max-w-lg" value={selectedMatchId} onChange={e => setSelectedMatchId(e.target.value)}>
          <option value="">— Choose a match —</option>
          {allMatches.map(m => (
            <option key={m.matchId} value={m.matchId}>
              {m.matchDate?.split('T')[0]} · {m.homeTeamName} vs {m.awayTeamName} [{m.status}]
            </option>
          ))}
        </select>
      </div>

      {!selectedMatchId ? (
        <div className="card"><EmptyState message="Select a match to view its events." icon={Zap} /></div>
      ) : (
        <>
          {/* Match header */}
          {selectedMatch && (
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6 flex-1">
                  <div className="text-center flex-1">
                    <p className="text-white font-black text-lg">{selectedMatch.homeTeamName}</p>
                    <p className="text-text-muted text-xs">Home</p>
                  </div>
                  <div className="text-center px-6 py-3 bg-dark-700 rounded-2xl border border-dark-400">
                    <p className="text-4xl font-black text-white tabular-nums">{homeGoals}<span className="text-dark-300 mx-2">–</span>{awayGoals}</p>
                    <p className="text-text-muted text-xs mt-1">{selectedMatch.matchDate?.split('T')[0]} · {selectedMatch.matchTime}</p>
                  </div>
                  <div className="text-center flex-1">
                    <p className="text-white font-black text-lg">{selectedMatch.awayTeamName}</p>
                    <p className="text-text-muted text-xs">Away</p>
                  </div>
                </div>
                {isAdmin && (
                  <button className="btn-primary ml-6 shrink-0" onClick={() => setModal('create')}>
                    <Plus className="w-4 h-4" /> Add Event
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Timeline */}
          {loading ? <PageLoader /> : error ? <ErrorMsg message={error} /> : events.length === 0 ? (
            <div className="card"><EmptyState message="No events recorded for this match." /></div>
          ) : (
            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-dark-500 flex items-center justify-between">
                <h3 className="text-white font-bold">Match Timeline</h3>
                <span className="badge-gray text-xs">{events.length} events</span>
              </div>
              <div className="divide-y divide-dark-500">
                {events.map(ev => (
                  <motion.div key={ev.eventId} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className={`flex items-center gap-4 px-5 py-3 border-l-4 ${EVENT_COLORS[ev.eventType] || 'border-l-dark-400'}`}>
                    <div className="w-10 text-center">
                      <span className="text-lg">{EVENT_ICONS[ev.eventType] || '•'}</span>
                    </div>
                    <div className="w-10 text-center">
                      <span className="text-pl-green font-black text-sm">{ev.eventMinute}'</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-semibold text-sm">{ev.playerName}</p>
                      {ev.assistPlayerName && (
                        <p className="text-text-muted text-xs">Assist: {ev.assistPlayerName}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-text-dim text-xs">{ev.teamName}</p>
                      <Badge value={ev.eventType} />
                    </div>
                    {isAdmin && (
                      <button onClick={() => { setActive(ev); setModal('delete'); }}
                        className="p-1.5 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add event modal */}
      <Modal open={modal === 'create'} onClose={() => setModal(null)} title="Add Match Event" size="md">
        <div className="space-y-5">
          <AddEventForm values={form} onChange={handleChange} match={selectedMatch} teams={teams} allPlayers={allPlayers} />
          <div className="flex gap-3 justify-end border-t border-dark-500 pt-4">
            <button className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Record Event
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <ConfirmModal open={modal === 'delete'} onClose={() => setModal(null)} onConfirm={handleDelete} loading={saving}
        title="Remove Event"
        message={`Remove this ${active?.eventType} event by ${active?.playerName} at minute ${active?.eventMinute}?`} />

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
