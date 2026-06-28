import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { Modal, ConfirmModal, PageLoader, EmptyState, ErrorMsg, SectionHeader, Badge, Toast } from '../components/ui';
import { useAuth } from '../context/AuthContext';

/**
 * Generic CRUD page.
 *
 * Props:
 *  title        string
 *  fetchAll     async fn() → array
 *  createFn     async fn(body) → record
 *  updateFn     async fn(id, body) → record
 *  deleteFn     async fn(id)
 *  idKey        string (default 'id')  — key used to identify records
 *  columns      [{ key, label, render? }]
 *  FormFields   React component: ({ values, onChange, mode }) → JSX
 *  defaultForm  object
 *  searchKey    string  — column to filter locally
 */
export default function CrudPage({
  title, fetchAll, createFn, updateFn, deleteFn,
  idKey = 'id', columns, FormFields, defaultForm, searchKey,
}) {
  const { isAdmin } = useAuth();
  const { data, loading, error, refetch } = useApi(fetchAll);

  const [search, setSearch] = useState('');
  const [modal,  setModal]  = useState(null); // null | 'create' | 'edit' | 'delete'
  const [active, setActive] = useState(null); // current record being edited/deleted
  const [form,   setForm]   = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [toast,  setToast]  = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const openCreate = () => { setForm(defaultForm); setActive(null); setModal('create'); };
  const openEdit   = row => { setForm(row); setActive(row); setModal('edit'); };
  const openDelete = row => { setActive(row); setModal('delete'); };
  const closeModal = () => { setModal(null); setActive(null); };

  const handleChange = useCallback(e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal === 'create') await createFn(form);
      else await updateFn(active[idKey], form);
      await refetch();
      closeModal();
      showToast(modal === 'create' ? `${title} created!` : `${title} updated!`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await deleteFn(active[idKey]);
      await refetch();
      closeModal();
      showToast(`${title} deleted.`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally { setSaving(false); }
  };

  const rows = (data || []).filter(r => {
    if (!search || !searchKey) return true;
    return String(r[searchKey] || '').toLowerCase().includes(search.toLowerCase());
  });

  if (loading) return <PageLoader />;
  if (error)   return <ErrorMsg message={error} />;

  return (
    <div className="space-y-4">
      <SectionHeader title={`${title}s (${rows.length})`}>
        {searchKey && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              className="form-input pl-9 w-52 py-2 text-xs"
              placeholder={`Search ${title.toLowerCase()}s…`}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        )}
        {isAdmin && createFn && (
          <button className="btn-primary" onClick={openCreate}>
            <Plus className="w-4 h-4" /> Add {title}
          </button>
        )}
      </SectionHeader>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-dark-500">
                {columns.map(c => <th key={c.key} className="th">{c.label}</th>)}
                {isAdmin && <th className="th text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {rows.length === 0 ? (
                  <tr><td colSpan={columns.length + 1}><EmptyState message={`No ${title.toLowerCase()}s found.`} /></td></tr>
                ) : rows.map((row, i) => (
                  <motion.tr key={row[idKey] || i}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="tr">
                    {columns.map(c => (
                      <td key={c.key} className="td">
                        {c.render ? c.render(row) : (row[c.key] ?? '—')}
                      </td>
                    ))}
                    {isAdmin && (
                      <td className="td text-right">
                        <div className="flex items-center justify-end gap-1">
                          {updateFn && (
                            <button onClick={() => openEdit(row)}
                              className="p-1.5 rounded-lg text-text-muted hover:text-pl-green hover:bg-dark-500 transition-colors">
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {deleteFn && (
                            <button onClick={() => openDelete(row)}
                              className="p-1.5 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit modal */}
      <Modal open={modal === 'create' || modal === 'edit'}
             onClose={closeModal}
             title={modal === 'create' ? `Add ${title}` : `Edit ${title}`}>
        <div className="space-y-4">
          <FormFields values={form} onChange={handleChange} mode={modal} />
          <div className="flex gap-3 justify-end pt-2">
            <button className="btn-secondary" onClick={closeModal}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {modal === 'create' ? 'Create' : 'Save changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <ConfirmModal
        open={modal === 'delete'}
        onClose={closeModal}
        onConfirm={handleDelete}
        loading={saving}
        message={`Are you sure you want to delete this ${title.toLowerCase()}? This action cannot be undone.`}
      />

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
