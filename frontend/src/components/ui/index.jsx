import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Loader2, InboxIcon } from 'lucide-react';

/* ── Stat Card ───────────────────────────────────────────────────────────────── */
export function StatCard({ icon: Icon, label, value, sub, color = 'green', trend }) {
  const colors = {
    green:  'text-pl-green  bg-pl-green/10  border-pl-green/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    blue:   'text-blue-400  bg-blue-500/10  border-blue-500/20',
    yellow: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    red:    'text-red-400   bg-red-500/10   border-red-500/20',
  };
  return (
    <motion.div whileHover={{ y: -2 }} className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-text-dim text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
          <p className="text-3xl font-black text-white">{value ?? '—'}</p>
          {sub && <p className="text-text-muted text-xs mt-1">{sub}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {trend !== undefined && (
        <p className={`text-xs mt-3 font-medium ${trend >= 0 ? 'text-pl-green' : 'text-red-400'}`}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)} vs last week
        </p>
      )}
    </motion.div>
  );
}

/* ── Badge ───────────────────────────────────────────────────────────────────── */
const BADGE_MAP = {
  Goalkeeper: 'badge-blue',
  Defender:   'badge-green',
  Midfielder: 'badge-yellow',
  Forward:    'badge-red',
  Completed:  'badge-green',
  Scheduled:  'badge-yellow',
  Cancelled:  'badge-gray',
  Admin:      'badge-purple',
  Viewer:     'badge-gray',
  Goal:         'badge-green',
  Assist:       'badge-blue',
  'Yellow Card':'badge-yellow',
  'Red Card':   'badge-red',
  Substitution: 'badge-gray',
};

export function Badge({ value }) {
  const cls = BADGE_MAP[value] || 'badge-gray';
  return <span className={cls}>{value}</span>;
}

/* ── Spinner ─────────────────────────────────────────────────────────────────── */
export function Spinner({ size = 'md' }) {
  const sz = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }[size];
  return (
    <div className="flex items-center justify-center p-8">
      <Loader2 className={`${sz} text-pl-green animate-spin`} />
    </div>
  );
}

/* ── Page loading ────────────────────────────────────────────────────────────── */
export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <Loader2 className="w-10 h-10 text-pl-green animate-spin mx-auto mb-3" />
        <p className="text-text-muted text-sm">Loading...</p>
      </div>
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────────────────────────── */
export function EmptyState({ message = 'No records found.', icon: Icon = InboxIcon }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-dark-600 border border-dark-400 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-text-muted" />
      </div>
      <p className="text-text-dim font-medium">{message}</p>
    </div>
  );
}

/* ── Error message ───────────────────────────────────────────────────────────── */
export function ErrorMsg({ message }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
      <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

/* ── Toast ───────────────────────────────────────────────────────────────────── */
export function Toast({ message, type = 'success', onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl
        ${type === 'success' ? 'bg-dark-700 border border-pl-green/40 text-pl-green'
                             : 'bg-dark-700 border border-red-500/40 text-red-400'}`}
    >
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose}><X className="w-4 h-4" /></button>
    </motion.div>
  );
}

/* ── Modal ───────────────────────────────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, size = 'md' }) {
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className={`w-full ${widths[size]} bg-dark-700 border border-dark-400 rounded-2xl shadow-2xl overflow-hidden`}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-dark-500">
                <h3 className="text-white font-bold text-base">{title}</h3>
                <button onClick={onClose}
                  className="w-8 h-8 rounded-lg bg-dark-600 flex items-center justify-center
                             hover:bg-dark-500 transition-colors text-gray-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6">{children}</div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Confirm delete modal ────────────────────────────────────────────────────── */
export function ConfirmModal({ open, onClose, onConfirm, title = 'Confirm Delete', message, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-text-dim text-sm mb-6">{message}</p>
      <div className="flex gap-3 justify-end">
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Delete
        </button>
      </div>
    </Modal>
  );
}

/* ── FormField ───────────────────────────────────────────────────────────────── */
export function FormField({ label, required, children, error }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-text-dim uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}

/* ── Section header ──────────────────────────────────────────────────────────── */
export function SectionHeader({ title, children }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-white font-bold text-base">{title}</h2>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

/* ── Score badge ─────────────────────────────────────────────────────────────── */
export function ScoreBadge({ home, away, status }) {
  if (status !== 'Completed') return <span className="badge-yellow text-xs">TBD</span>;
  return (
    <span className="font-black text-white text-sm tabular-nums">
      {home} <span className="text-text-muted">–</span> {away}
    </span>
  );
}
