import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, Loader2, Trophy, MapPin, User } from 'lucide-react';
import { matchApi } from '../api';
import { useApi } from '../hooks/useApi';
import { Modal, PageLoader, EmptyState, ErrorMsg, FormField, Toast, SectionHeader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import TeamLogo from '../components/common/TeamLogo';

export default function MatchResults() {
  const { isAdmin } = useAuth();
  
  const apiState = useApi(() =>
    matchApi.getAll()
);

console.log("apiState =", apiState);
console.log("apiState.data =", apiState.data);
console.log("isArray =", Array.isArray(apiState.data));

const matches = Array.isArray(apiState.data) ? apiState.data : [];
const loading = apiState.loading;
const error = apiState.error;
const refetch = apiState.refetch;


  const [modal,  setModal]  = useState(false);
  const [active, setActive] = useState(null);
  const [form,   setForm]   = useState({ homeGoals: '', awayGoals: '' });
  const [saving, setSaving] = useState(false);
  const [toast,  setToast]  = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3500); };

  const openEdit = m => {
    setActive(m);
    setForm({ homeGoals: String(m.homeGoals ?? ''), awayGoals: String(m.awayGoals ?? '') });
    setModal(true);
  };
  const closeModal = () => { setModal(false); setActive(null); };
  const handleChange = useCallback(e => setForm(f => ({ ...f, [e.target.name]: e.target.value })), []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await matchApi.updateResult(active.matchId, { homeGoals: parseInt(form.homeGoals), awayGoals: parseInt(form.awayGoals) });
      await refetch(); closeModal();
      showToast('Result updated and standings recalculated!');
    } catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  // Determine winner styling
  const getStyle = (teamGoals, oppGoals) => {
    if (teamGoals > oppGoals) return 'text-pl-green font-black';
    if (teamGoals < oppGoals) return 'text-red-400 font-semibold';
    return 'text-text-dim font-semibold';
  };

  // Group by date (most recent first)
  const sorted = [...matches].sort((a, b) => {

    // Sort by date (earliest first)
    const dateCompare = new Date(a.matchDate) - new Date(b.matchDate);

    if (dateCompare !== 0) {
        return dateCompare;
    }

    // Same date -> sort by kickoff time
    return a.matchTime.localeCompare(b.matchTime);

});
  const byDate = sorted.reduce((acc, m) => {
    const d = m.matchDate?.split('T')[0] || 'Unknown';
    if (!acc[d]) acc[d] = [];
    acc[d].push(m);
    return acc;
  }, {});

  if (loading) return <PageLoader />;
  if (error)   return <ErrorMsg message={error} />;

  return (
    <div className="space-y-5">
      <SectionHeader title={`Match Results (${matches.length})`} />

      {matches.length === 0 ? (
        <div className="card"><EmptyState message="No completed matches yet." icon={Trophy} /></div>
      ) : (
        Object.entries(byDate).map(([date, dayMatches]) => (
          <div key={date}>
            <div className="flex items-center gap-3 mb-3">
              <Trophy className="w-4 h-4 text-pl-green" />
              <span className="text-white font-bold text-sm">
                {new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
              <div className="flex-1 h-px bg-dark-500" />
            </div>
            <div className="grid gap-3">
              {dayMatches.map(m => (
                <motion.div key={m.matchId} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  className="card p-4 hover:border-dark-300 transition-colors">
                  <div className="flex items-center gap-4">
                    {/* Home */}
                    {/* Home */}
<div className="flex-1 flex items-center justify-end gap-3">

  <span className={`text-sm ${getStyle(m.homeGoals, m.awayGoals)}`}>
    {m.homeTeamName}
  </span>

  <TeamLogo
    logo={m.homeLogoUrl}
    team={m.homeTeamName}
    size={32}
  />

</div>

                    {/* Score */}
<div className="flex items-center gap-1 shrink-0 px-4 py-2 bg-dark-700 rounded-xl border border-dark-400">

  {m.status === "Scheduled" ? (

    <span className="text-yellow-400 font-bold text-lg">
      VS
    </span>

  ) : (

    <>
      <span className={`text-2xl font-black tabular-nums ${getStyle(m.homeGoals, m.awayGoals)}`}>
        {m.homeGoals}
      </span>

      <span className="text-dark-300 mx-1 text-xl">
        –
      </span>

      <span className={`text-2xl font-black tabular-nums ${getStyle(m.awayGoals, m.homeGoals)}`}>
        {m.awayGoals}
      </span>
    </>

  )}

</div>

                    {/* Away */}
                    {/* Away */}
<div className="flex-1 flex items-center gap-3">

  <TeamLogo
    logo={m.awayLogoUrl}
    team={m.awayTeamName}
    size={32}
  />

  <span className={`text-sm ${getStyle(m.awayGoals, m.homeGoals)}`}>
    {m.awayTeamName}
  </span>

</div>

                    {/* Edit + meta */}
                    <div className="hidden lg:flex flex-col items-end gap-1 shrink-0 w-40">
                      <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                        <MapPin className="w-3 h-3" />{m.stadiumName}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-text-muted">
                        <User className="w-3 h-3" />{m.refereeName}
                      </div>
                    </div>

                    {isAdmin && (
  <button
    onClick={() => openEdit(m)}
    className="px-3 py-2 rounded-xl bg-pl-green text-black font-semibold hover:opacity-90 transition flex items-center gap-2"
  >
    <Pencil className="w-4 h-4" />

    {m.status === "Scheduled"
      ? "Enter Result"
      : "Edit"}
  </button>
)}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Update result modal */}
      <Modal
    open={modal}
    onClose={closeModal}
    title={
        active?.status === "Scheduled"
            ? "Enter Match Result"
            : "Update Match Result"
    }
    size="sm"
>
        {active && (
          <div className="space-y-5">
            <div className="text-center py-3 bg-dark-700 rounded-xl border border-dark-500">
              <p className="text-text-muted text-xs mb-2">{active.matchDate?.split('T')[0]}</p>
              <p className="text-white font-bold">{active.homeTeamName} vs {active.awayTeamName}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label={`${active.homeTeamName} Goals`} required>
                <input name="homeGoals" type="number" className="form-input text-center text-2xl font-bold"
                  min={0} value={form.homeGoals} onChange={handleChange} />
              </FormField>
              <FormField label={`${active.awayTeamName} Goals`} required>
                <input name="awayGoals" type="number" className="form-input text-center text-2xl font-bold"
                  min={0} value={form.awayGoals} onChange={handleChange} />
              </FormField>
            </div>
            <p className="text-xs text-text-muted text-center">Saving will automatically recalculate the league standings.</p>
            <div className="flex gap-3 justify-end border-t border-dark-500 pt-4">
              <button className="btn-secondary" onClick={closeModal}>Cancel</button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
    {saving && <Loader2 className="w-4 h-4 animate-spin" />}

    {active?.status === "Scheduled"
        ? "Complete Match"
        : "Update Result"}
</button>
            </div>
          </div>
        )}
      </Modal>

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
