import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, XCircle, Loader2, Calendar, MapPin, User } from 'lucide-react';
import { matchApi, teamApi, stadiumApi, refereeApi, leagueApi } from '../api';
import { useApi } from '../hooks/useApi';
import { Modal, ConfirmModal, PageLoader, EmptyState, ErrorMsg, FormField, Toast, SectionHeader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import TeamLogo from '../components/common/TeamLogo';

function ScheduleForm({ values, onChange, leagues, teams, stadiums, referees }) {
  const homeTeamId = values.homeTeamId;
  const homeStadiums = stadiums.filter(s => !homeTeamId || String(s.teamId) === String(homeTeamId));

  return (
    <div className="grid grid-cols-2 gap-4">
      <FormField label="League" required>
        <select name="leagueId" className="form-select" value={values.leagueId || ''} onChange={onChange}>
          <option value="">Select league</option>
          {leagues.map(l => <option key={l.leagueId} value={l.leagueId}>{l.leagueName} ({l.season})</option>)}
        </select>
      </FormField>
      <FormField label="Match Date" required>
        <input name="matchDate" type="date" className="form-input" value={values.matchDate || ''} onChange={onChange} />
      </FormField>
      <FormField label="Home Team" required>
        <select name="homeTeamId" className="form-select" value={values.homeTeamId || ''} onChange={onChange}>
          <option value="">Select home team</option>
          {teams.map(t => <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
      </FormField>
      <FormField label="Away Team" required>
        <select name="awayTeamId" className="form-select" value={values.awayTeamId || ''} onChange={onChange}>
          <option value="">Select away team</option>
          {teams.filter(t => String(t.teamId) !== String(values.homeTeamId)).map(t =>
            <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
      </FormField>
      <FormField label="Stadium" required>
        <select name="stadiumId" className="form-select" value={values.stadiumId || ''} onChange={onChange}>
          <option value="">Select stadium</option>
          {homeStadiums.map(s => <option key={s.stadiumId} value={s.stadiumId}>{s.stadiumName}</option>)}
        </select>
      </FormField>
      <FormField label="Referee" required>
        <select name="refereeId" className="form-select" value={values.refereeId || ''} onChange={onChange}>
          <option value="">Select referee</option>
          {referees.map(r => <option key={r.refereeId} value={r.refereeId}>{r.refereeName}</option>)}
        </select>
      </FormField>
      <div className="col-span-2">
        <FormField label="Kick-off Time (HH:MM)" required>
          <input name="matchTime" className="form-input" value={values.matchTime || ''} onChange={onChange}
            placeholder="e.g. 15:00" pattern="^([01]\d|2[0-3]):[0-5]\d$" />
        </FormField>
      </div>
    </div>
  );
}

export default function Fixtures() {
  const { isAdmin } = useAuth();
  const { data: matches = [], loading, error, refetch } = useApi(() => matchApi.getAll({ status: 'Scheduled' }));
  const { data: leagues   = [] } = useApi(leagueApi.getAll);
  const { data: teams     = [] } = useApi(teamApi.getAll);
  const { data: stadiums  = [] } = useApi(stadiumApi.getAll);
  const { data: referees  = [] } = useApi(refereeApi.getAll);

  const defaultForm = { leagueId: '', homeTeamId: '', awayTeamId: '', stadiumId: '', refereeId: '', matchDate: '', matchTime: '' };

  const [modal,  setModal]  = useState(null);
  const [active, setActive] = useState(null);
  const [form,   setForm]   = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [toast,  setToast]  = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3500); };
  const closeModal = () => { setModal(null); setActive(null); };
  const handleChange = useCallback(e => setForm(f => ({ ...f, [e.target.name]: e.target.value })), []);

  const handleSchedule = async () => {
    setSaving(true);
    try { await matchApi.schedule(form); await refetch(); closeModal(); showToast('Match scheduled successfully!'); }
    catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleCancel = async () => {
    setSaving(true);
    try { await matchApi.cancel(active.matchId); await refetch(); closeModal(); showToast('Match cancelled.'); }
    catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;
  if (error)   return <ErrorMsg message={error} />;

  // Group fixtures by date
  const byDate = matches.reduce((acc, m) => {
    const d = m.matchDate?.split('T')[0] || 'Unknown';
    if (!acc[d]) acc[d] = [];
    acc[d].push(m);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <SectionHeader title={`Upcoming Fixtures (${matches.length})`}>
        {isAdmin && (
          <button className="btn-primary" onClick={() => { setForm(defaultForm); setModal('create'); }}>
            <Plus className="w-4 h-4" /> Schedule Match
          </button>
        )}
      </SectionHeader>

      {matches.length === 0 ? (
        <div className="card"><EmptyState message="No upcoming fixtures." icon={Calendar} /></div>
      ) : (
        Object.entries(byDate).map(([date, dayMatches]) => (
          <div key={date}>
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-4 h-4 text-pl-green" />
              <span className="text-white font-bold text-sm">{new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
              <div className="flex-1 h-px bg-dark-500" />
            </div>
            <div className="grid gap-3">
              {dayMatches.map(m => (
                <motion.div key={m.matchId} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="card p-4 flex items-center gap-4">
                  {/* Kick-off */}
                  <div className="text-center w-14 shrink-0">
                    <p className="text-pl-green font-bold text-lg">{m.matchTime}</p>
                    <p className="text-text-muted text-[10px] uppercase">KO</p>
                  </div>
                  <div className="w-px h-10 bg-dark-400" />
                  {/* Teams */}
                  <div className="flex-1 grid grid-cols-3 items-center gap-3">

  {/* Home Team */}
  <div className="flex items-center justify-end gap-2">
    <span className="font-bold text-white text-sm text-right">
      {m.homeTeamName}
    </span>

    <TeamLogo
      logo={m.homeLogoUrl}
      team={m.homeTeamName}
      size={34}
    />
  </div>

  {/* VS */}
  <div className="text-center">
    <span className="badge-yellow text-xs px-3 py-1">
      VS
    </span>
  </div>

  {/* Away Team */}
  <div className="flex items-center gap-2">
    <TeamLogo
      logo={m.awayLogoUrl}
      team={m.awayTeamName}
      size={34}
    />

    <span className="font-bold text-white text-sm">
      {m.awayTeamName}
    </span>
  </div>

</div>
                  <div className="w-px h-10 bg-dark-400" />
                  {/* Info */}
                  <div className="hidden md:block w-44 shrink-0">
                    <div className="flex items-center gap-1.5 text-xs text-text-muted mb-1">
                      <MapPin className="w-3 h-3" />{m.stadiumName}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-text-muted">
                      <User className="w-3 h-3" />{m.refereeName}
                    </div>
                  </div>
                  {/* Cancel */}
                  {isAdmin && (
                    <button onClick={() => { setActive(m); setModal('cancel'); }}
                      className="p-2 rounded-xl text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                      title="Cancel match">
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Schedule modal */}
      <Modal open={modal === 'create'} onClose={closeModal} title="Schedule New Match" size="lg">
        <div className="space-y-5">
          <ScheduleForm values={form} onChange={handleChange} leagues={leagues} teams={teams} stadiums={stadiums} referees={referees} />
          <div className="flex gap-3 justify-end pt-1 border-t border-dark-500">
            <button className="btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn-primary" onClick={handleSchedule} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Schedule Match
            </button>
          </div>
        </div>
      </Modal>

      {/* Cancel confirm */}
      <ConfirmModal open={modal === 'cancel'} onClose={closeModal} onConfirm={handleCancel} loading={saving}
        title="Cancel Match"
        message={`Cancel ${active?.homeTeamName} vs ${active?.awayTeamName} on ${active?.matchDate?.split('T')[0]}?`} />

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
