import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Database, Shield, RefreshCw, CheckCircle2, XCircle, Loader2, Plus, Pencil, Trash2 } from 'lucide-react';
import { leagueApi } from '../api';
import { useApi } from '../hooks/useApi';
import { Modal, ConfirmModal, FormField, Toast, PageLoader, ErrorMsg } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';

function LeagueForm({ values, onChange }) {
  return (
    <div className="space-y-4">
      <FormField label="League Name" required>
        <input name="leagueName" className="form-input" value={values.leagueName || ''} onChange={onChange} />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Country" required>
          <input name="country" className="form-input" value={values.country || ''} onChange={onChange} />
        </FormField>
        <FormField label="Season" required>
          <input name="season" className="form-input" placeholder="e.g. 2025/26" value={values.season || ''} onChange={onChange} />
        </FormField>
        <FormField label="Start Date" required>
          <input name="startDate" type="date" className="form-input" value={values.startDate || ''} onChange={onChange} />
        </FormField>
        <FormField label="End Date" required>
          <input name="endDate" type="date" className="form-input" value={values.endDate || ''} onChange={onChange} />
        </FormField>
      </div>
    </div>
  );
}

function HealthBadge({ status }) {
  if (status === 'loading') return <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />;
  if (status === 'ok')      return <CheckCircle2 className="w-4 h-4 text-pl-green" />;
  return <XCircle className="w-4 h-4 text-red-400" />;
}

export default function Settings() {
  const { isAdmin, user } = useAuth();
  const { data: leagues = [], loading, error, refetch } = useApi(leagueApi.getAll);

  const defaultForm = { leagueName: '', country: 'England', season: '', startDate: '', endDate: '' };
  const [modal,  setModal]  = useState(null);
  const [active, setActive] = useState(null);
  const [form,   setForm]   = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [health, setHealth] = useState('idle');
  const [toast,  setToast]  = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3500); };
  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const openCreate = () => { setForm(defaultForm); setActive(null); setModal('create'); };
  const openEdit   = l  => { setForm({ ...l, startDate: l.startDate?.split('T')[0], endDate: l.endDate?.split('T')[0] }); setActive(l); setModal('edit'); };
  const openDelete = l  => { setActive(l); setModal('delete'); };
  const closeModal = () => { setModal(null); setActive(null); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal === 'create') await leagueApi.create(form);
      else await leagueApi.update(active.leagueId, form);
      await refetch(); closeModal();
      showToast(modal === 'create' ? 'League created!' : 'League updated!');
    } catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try { await leagueApi.remove(active.leagueId); await refetch(); closeModal(); showToast('League deleted.'); }
    catch (e) { showToast(e.message, 'error'); }
    finally { setSaving(false); }
  };

  const checkHealth = async () => {
    setHealth('loading');
    try {
      await axios.get('/health');
      setHealth('ok');
    } catch { setHealth('error'); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* System info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: Shield,      label: 'Logged in as',    value: user?.username, sub: user?.role },
          { icon: Database,    label: 'Database',         value: 'Oracle DB',   sub: 'Connected via oracledb v6 (thin mode)' },
          { icon: SettingsIcon,label: 'API Version',      value: 'v1.0',        sub: 'Node.js / Express' },
        ].map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="card p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-pl-green/10 border border-pl-green/20 flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-pl-green" />
            </div>
            <div>
              <p className="text-text-muted text-xs">{label}</p>
              <p className="text-white font-bold text-sm">{value}</p>
              <p className="text-text-muted text-[10px]">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Health check */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold">API Health Check</h3>
            <p className="text-text-muted text-xs mt-1">Verify the backend API is reachable</p>
          </div>
          <div className="flex items-center gap-3">
            <HealthBadge status={health} />
            {health !== 'idle' && (
              <span className={`text-xs font-semibold ${health === 'ok' ? 'text-pl-green' : health === 'error' ? 'text-red-400' : 'text-yellow-400'}`}>
                {health === 'ok' ? 'API Online' : health === 'error' ? 'API Unreachable' : 'Checking…'}
              </span>
            )}
            <button className="btn-secondary" onClick={checkHealth}>
              <RefreshCw className="w-3.5 h-3.5" /> Check
            </button>
          </div>
        </div>
      </div>

      {/* League management */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-dark-500 flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold">League Management</h3>
            <p className="text-text-muted text-xs mt-0.5">Add or remove league seasons</p>
          </div>
          {isAdmin && (
            <button className="btn-primary" onClick={openCreate}>
              <Plus className="w-4 h-4" /> New League
            </button>
          )}
        </div>

        {error && <div className="p-4"><ErrorMsg message={error} /></div>}

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-dark-500">
              <th className="th">League</th>
              <th className="th">Country</th>
              <th className="th">Season</th>
              <th className="th">Start</th>
              <th className="th">End</th>
              {isAdmin && <th className="th text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {leagues.map(l => (
              <motion.tr key={l.leagueId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="tr">
                <td className="td font-semibold">{l.leagueName}</td>
                <td className="td text-text-dim">{l.country}</td>
                <td className="td"><span className="badge-purple">{l.season}</span></td>
                <td className="td text-text-dim text-xs">{l.startDate?.split('T')[0]}</td>
                <td className="td text-text-dim text-xs">{l.endDate?.split('T')[0]}</td>
                {isAdmin && (
                  <td className="td text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(l)} className="p-1.5 rounded-lg text-text-muted hover:text-pl-green hover:bg-dark-500 transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => openDelete(l)} className="p-1.5 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors">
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

      {/* DB schema reference */}
      <div className="card p-5">
        <h3 className="text-white font-bold mb-4">Database Schema Reference</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          {[
            { label: 'Tables', count: 12, color: 'text-pl-green' },
            { label: 'Views',  count: 5,  color: 'text-blue-400' },
            { label: 'Stored Procedures', count: 5, color: 'text-yellow-400' },
            { label: 'Functions', count: 5, color: 'text-purple-400' },
            { label: 'Triggers',  count: 5, color: 'text-red-400' },
            { label: 'Sequences', count: 12, color: 'text-text-dim' },
          ].map(({ label, count, color }) => (
            <div key={label} className="flex items-center gap-2 bg-dark-700 rounded-xl px-3 py-2 border border-dark-500">
              <span className={`font-black text-lg ${color}`}>{count}</span>
              <span className="text-text-muted">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <Modal open={modal === 'create' || modal === 'edit'} onClose={closeModal}
        title={modal === 'create' ? 'New League' : `Edit — ${active?.leagueName}`} size="md">
        <div className="space-y-5">
          <LeagueForm values={form} onChange={handleChange} />
          <div className="flex gap-3 justify-end border-t border-dark-500 pt-4">
            <button className="btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {modal === 'create' ? 'Create League' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={modal === 'delete'} onClose={closeModal} onConfirm={handleDelete} loading={saving}
        message={`Delete league "${active?.leagueName}"? All associated data may be affected.`} />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
