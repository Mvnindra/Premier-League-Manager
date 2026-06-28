import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, ArrowRightLeft, Loader2, Users, Target, Award } from 'lucide-react';
import { playerApi, teamApi } from '../api';
import { useApi } from '../hooks/useApi';
import { Modal, ConfirmModal, PageLoader, EmptyState, ErrorMsg, FormField, Badge, Toast, SectionHeader, StatCard } from '../components/ui';
import { useAuth } from '../context/AuthContext';

const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];

const POSITION_COLORS = {
  Goalkeeper: 'badge-blue',
  Defender: 'badge-green',
  Midfielder: 'badge-yellow',
  Forward: 'badge-red',
};

function PlayerForm({ values, onChange, teams = [], mode }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2">
        <FormField label="Player Name" required>
          <input name="playerName" className="form-input" value={values.playerName || ''} onChange={onChange} placeholder="Full name" />
        </FormField>
      </div>
      <FormField label="Team" required>
        <select name="teamId" className="form-select" value={values.teamId || ''} onChange={onChange}>
          <option value="">Select team</option>
          {teams.map(t => <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
      </FormField>
      <FormField label="Position" required>
        <select name="position" className="form-select" value={values.position || ''} onChange={onChange}>
          <option value="">Select position</option>
          {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </FormField>
      <FormField label="Jersey Number" required>
        <input name="jerseyNumber" type="number" className="form-input" min={1} max={99} value={values.jerseyNumber || ''} onChange={onChange} />
      </FormField>
      <FormField label="Nationality">
        <input name="nationality" className="form-input" value={values.nationality || ''} onChange={onChange} />
      </FormField>
      <FormField label="Age">
        <input name="age" type="number" className="form-input" min={16} max={45} value={values.age || ''} onChange={onChange} />
      </FormField>
      <FormField label="Height (cm)">
        <input name="heightCm" type="number" className="form-input" min={140} max={230} value={values.heightCm || ''} onChange={onChange} />
      </FormField>
      <FormField label="Market Value (£)">
        <input name="marketValue" type="number" className="form-input" min={0} value={values.marketValue || ''} onChange={onChange} />
      </FormField>
    </div>
  );
}

function TransferForm({ values, onChange, teams = [] }) {
  return (
    <div className="space-y-4">
      <div className="p-3 bg-dark-700 rounded-xl border border-dark-400 text-sm text-text-dim">
        Transferring: <span className="text-white font-semibold">{values._playerName}</span>
        {' '}from <span className="text-pl-green">{values._fromTeam}</span>
      </div>
      <FormField label="New Team" required>
        <select name="newTeamId" className="form-select" value={values.newTeamId || ''} onChange={onChange}>
          <option value="">Select destination club</option>
          {teams.map(t => <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
      </FormField>
      <FormField label="New Jersey Number" required>
        <input name="newJerseyNumber" type="number" className="form-input" min={1} max={99}
          value={values.newJerseyNumber || ''} onChange={onChange} placeholder="1–99" />
      </FormField>
    </div>
  );
}

export default function Players() {
  const { isAdmin } = useAuth();
  const {
  data: playersData,
  loading,
  error,
  refetch
} = useApi(playerApi.getAll);

const {
  data: teamsData
} = useApi(teamApi.getAll);

const players = playersData || [];
const teams = teamsData || [];

  const [search,   setSearch]   = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [posFilter,  setPosFilter]  = useState('');
  const [modal,    setModal]    = useState(null);
  const [active,   setActive]   = useState(null);
  const [form,     setForm]     = useState({});
  const [transfer, setTransfer] = useState({});
  const [saving,   setSaving]   = useState(false);
  const [toast,    setToast]    = useState(null);

  const showToast = (message, type = 'success') => { setToast({ message, type }); setTimeout(() => setToast(null), 3500); };

  const defaultForm = { playerName: '', teamId: '', position: '', jerseyNumber: '', nationality: '', age: '', heightCm: '', marketValue: '' };

  const openCreate   = ()  => { setForm(defaultForm); setModal('create'); };
  const openEdit     = row => { setForm({ ...row }); setActive(row); setModal('edit'); };
  const openDelete   = row => { setActive(row); setModal('delete'); };
  const openTransfer = row => {
    setActive(row);
    setTransfer({ newTeamId: '', newJerseyNumber: '', _playerName: row.playerName, _fromTeam: row.teamName });
    setModal('transfer');
  };
  const closeModal = () => { setModal(null); setActive(null); };

  const handleChange = useCallback(e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }, []);
  const handleTransferChange = useCallback(e => {
    setTransfer(f => ({ ...f, [e.target.name]: e.target.value }));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal === 'create') await playerApi.register(form);
      else await playerApi.update(active.playerId, form);
      await refetch(); closeModal();
      showToast(modal === 'create' ? 'Player registered!' : 'Player updated!');
    } catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try { await playerApi.remove(active.playerId); await refetch(); closeModal(); showToast('Player deleted.'); }
    catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleTransfer = async () => {
    setSaving(true);
    try {
      await playerApi.transfer(active.playerId, { newTeamId: transfer.newTeamId, newJerseyNumber: transfer.newJerseyNumber });
      await refetch(); closeModal(); showToast(`${active.playerName} transferred successfully!`);
    } catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const filtered = players.filter(p => {
    const matchSearch = !search || p.playerName?.toLowerCase().includes(search.toLowerCase());
    const matchTeam   = !teamFilter || String(p.teamId) === teamFilter;
    const matchPos    = !posFilter  || p.position === posFilter;
    return matchSearch && matchTeam && matchPos;
  });

  // Summary stats
  const totalMarket = filtered.reduce((s, p) => s + (p.marketValue || 0), 0);
  const posCounts = POSITIONS.map(pos => ({ pos, count: players.filter(p => p.position === pos).length }));

  const formatValue = v => v >= 1e6 ? `£${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `£${(v / 1e3).toFixed(0)}K` : `£${v}`;

  if (loading) return <PageLoader />;
  if (error)   return <ErrorMsg message={error} />;

  return (
    <div className="space-y-5">
      {/* Mini stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users}  label="Total Players"   value={players.length}      color="blue" />
        <StatCard icon={Target} label="Squad Value"     value={formatValue(players.reduce((s,p)=>s+(p.marketValue||0),0))} color="green" />
        {posCounts.slice(0,2).map(({ pos, count }) => (
          <StatCard key={pos} icon={Award} label={pos + 's'} value={count} color="purple" />
        ))}
      </div>

      {/* Filters + actions */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input className="form-input pl-9 w-52 py-2 text-sm" placeholder="Search players…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="form-select w-44 py-2 text-sm" value={teamFilter} onChange={e => setTeamFilter(e.target.value)}>
          <option value="">All clubs</option>
          {teams.map(t => <option key={t.teamId} value={t.teamId}>{t.teamName}</option>)}
        </select>
        <select className="form-select w-36 py-2 text-sm" value={posFilter} onChange={e => setPosFilter(e.target.value)}>
          <option value="">All positions</option>
          {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <span className="text-text-muted text-sm ml-auto">{filtered.length} players</span>
        {isAdmin && (
          <button className="btn-primary" onClick={openCreate}>
            <Plus className="w-4 h-4" /> Register Player
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-500">
                <th className="th">#</th>
                <th className="th">Player</th>
                <th className="th">Club</th>
                <th className="th">Pos</th>
                <th className="th text-center">Jersey</th>
                <th className="th">Nationality</th>
                <th className="th text-right">Market Value</th>
                {isAdmin && <th className="th text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8}><EmptyState message="No players match your filters." /></td></tr>
              ) : filtered.map((p, i) => (
                <motion.tr key={p.playerId} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: i * 0.02 } }} className="tr">
                  <td className="td text-text-muted text-xs">{p.playerId}</td>
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-pl-purple-mid flex items-center justify-center text-xs font-bold text-pl-green">
                        {p.playerName?.[0]}
                      </div>
                      <span className="font-semibold text-white">{p.playerName}</span>
                    </div>
                  </td>
                  <td className="td text-text-dim">{p.teamName}</td>
                  <td className="td"><span className={POSITION_COLORS[p.position] || 'badge-gray'}>{p.position}</span></td>
                  <td className="td text-center font-mono text-text-dim">{p.jerseyNumber}</td>
                  <td className="td text-text-dim">{p.nationality}</td>
                  <td className="td text-right text-pl-green font-semibold">{formatValue(p.marketValue || 0)}</td>
                  {isAdmin && (
                    <td className="td text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button title="Transfer" onClick={() => openTransfer(p)}
                          className="p-1.5 rounded-lg text-text-muted hover:text-blue-400 hover:bg-blue-500/10 transition-colors">
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                        </button>
                        <button title="Edit" onClick={() => openEdit(p)}
                          className="p-1.5 rounded-lg text-text-muted hover:text-pl-green hover:bg-dark-500 transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button title="Delete" onClick={() => openDelete(p)}
                          className="p-1.5 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit modal */}
      <Modal open={modal === 'create' || modal === 'edit'} onClose={closeModal}
        title={modal === 'create' ? 'Register New Player' : `Edit — ${active?.playerName}`} size="lg">
        <div className="space-y-5">
          <PlayerForm values={form} onChange={handleChange} teams={teams} mode={modal} />
          <div className="flex gap-3 justify-end pt-1 border-t border-dark-500">
            <button className="btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {modal === 'create' ? 'Register Player' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Transfer modal */}
      <Modal open={modal === 'transfer'} onClose={closeModal} title="Transfer Player" size="sm">
        <div className="space-y-5">
          <TransferForm values={transfer} onChange={handleTransferChange} teams={teams.filter(t => t.teamId !== active?.teamId)} />
          <div className="flex gap-3 justify-end pt-1 border-t border-dark-500">
            <button className="btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn-primary" onClick={handleTransfer} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Confirm Transfer
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <ConfirmModal open={modal === 'delete'} onClose={closeModal} onConfirm={handleDelete} loading={saving}
        message={`Delete ${active?.playerName}? This cannot be undone.`} />

      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
