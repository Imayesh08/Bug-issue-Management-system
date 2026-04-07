import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, User, Tag, Calendar } from 'lucide-react';
import { useBugs } from '../../context/BugContext';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../context/RealtimeContext';
import { priorityColor, statusColor, capitalize, formatDate, timeAgo } from '../../utils/helpers';
import Avatar from './Avatar';
import Comments from './Comments';
import ActivityTimeline from './ActivityTimeline';
import BugDNAPanel from './BugDNAPanel';

const STATUSES = ['open', 'in-progress', 'resolved', 'closed'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];

export default function BugDetailModal({ bug, onClose }) {
  const { updateStatus, activity } = useBugs();
  const { user } = useAuth();
  const {
    joinBug, leaveBug, setEditing, viewersByBug, editingByBug, typingByBug, socketConnected,
  } = useRealtime();
  const [tab, setTab] = useState('comments');

  const bugActivity = activity.filter(a => a.bugId === bug.id || a.bugId === bug._id);
  const canEdit = user?.role === 'admin' || user?.role === 'developer';
  const bugKey = bug.id || bug._id;
  const liveViewers = useMemo(() => viewersByBug[bugKey] || [], [viewersByBug, bugKey]);
  const liveEditors = useMemo(() => editingByBug[bugKey] || [], [editingByBug, bugKey]);
  const liveTypers = useMemo(() => typingByBug[bugKey] || [], [typingByBug, bugKey]);

  // Join/leave presence
  useEffect(() => {
    const name = user?.name || 'Anonymous';
    joinBug(bugKey, name);
    if (canEdit) setEditing(bugKey, name, true);
    return () => {
      if (canEdit) setEditing(bugKey, name, false);
      leaveBug(bugKey, name);
    };
  }, [bugKey, user?.name, canEdit, joinBug, leaveBug, setEditing]);

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={e => e.target === e.currentTarget && onClose()}>
        <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
          className="bg-white dark:bg-surface-900 rounded-2xl shadow-card-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">

          {/* Header */}
          <div className="flex items-start justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex-1 min-w-0 pr-4 space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`badge ${priorityColor[bug.priority]}`}>{capitalize(bug.priority)}</span>
                <span className={`badge ${statusColor[bug.status]}`}>{capitalize(bug.status)}</span>
                {bug.aiSuggested && (
                  <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400">
                    🤖 AI Priority
                  </span>
                )}
                {bug.autoAssigned && (
                  <span className="badge bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400" title={bug.assignmentReason}>
                    ⚡ Auto-assigned {bug.assignmentScore ? `· ${bug.assignmentScore}% match` : ''}
                  </span>
                )}
              </div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white leading-snug">{bug.title}</h2>
              <p className="text-xs text-zinc-400 mt-1">#{bug.id} · Reported {timeAgo(bug.created)} by {bug.reporter}</p>

              <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${socketConnected ? 'bg-emerald-500' : 'bg-amber-400'} animate-pulse`} />
                  <span>{socketConnected ? 'Live via Socket.io' : 'Offline mode (local broadcast)'}</span>
                </div>
                {liveViewers.length > 0 && (
                  <div className="flex items-center gap-1">
                    <div className="flex -space-x-2">
                      {liveViewers.slice(0, 4).map(name => (
                        <Avatar key={name} name={name} size="2xs" />
                      ))}
                    </div>
                    <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                      {liveViewers.length} viewing
                    </span>
                  </div>
                )}
                {liveEditors.length > 0 && (
                  <div className="flex items-center gap-1 text-primary-600 dark:text-primary-400">
                    <span className="w-2 h-2 rounded-full bg-primary-500 animate-ping" />
                    <span>{liveEditors.join(', ')} {liveEditors.length === 1 ? 'is' : 'are'} editing…</span>
                  </div>
                )}
                {liveTypers.length > 0 && (
                  <div className="flex items-center gap-1 text-primary-600 dark:text-primary-400">
                    <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                    <span>{liveTypers.join(', ')} typing in comments…</span>
                  </div>
                )}
              </div>
            </div>
            <button onClick={onClose} className="btn-ghost p-2 shrink-0"><X size={18} /></button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6 space-y-5">
              {/* Description */}
              {bug.description && (
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">Description</p>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3">
                    {bug.description}
                  </p>
                </div>
              )}

              {/* Meta grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: User,     label: 'Assignee', value: bug.assignee || 'Unassigned' },
                  { icon: Calendar, label: 'Created',  value: formatDate(bug.created) },
                  { icon: Clock,    label: 'Updated',  value: bug.updatedAt ? timeAgo(bug.updatedAt) : '—' },
                  { icon: Tag,      label: 'Tags',     value: bug.tags?.join(', ') || '—' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3">
                    <Icon size={14} className="text-zinc-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide">{label}</p>
                      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 truncate">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Status change (admin/dev) */}
              {canEdit && (
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">Update Status</p>
                  <div className="flex gap-2 flex-wrap">
                    {STATUSES.map(s => (
                      <button key={s} onClick={() => updateStatus(bug.id || bug._id, s, user?.name)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          bug.status === s
                            ? 'bg-primary-600 text-white shadow-glow-sm'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                        }`}>
                        {capitalize(s)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bug DNA Analysis Panel */}
              <BugDNAPanel bug={bug} />

              {/* Tabs: Comments / Activity */}
              <div>
                <div className="flex gap-1 mb-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl p-1">
                  {['comments', 'activity'].map(t => (
                    <button key={t} onClick={() => setTab(t)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize ${
                        tab === t
                          ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                          : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                      }`}>
                      {t}
                    </button>
                  ))}
                </div>

                {tab === 'comments' && (
                  <Comments bugId={bug.id || bug._id} bugTitle={bug.title} />
                )}
                {tab === 'activity' && (
                  <ActivityTimeline activity={bugActivity} maxItems={20} />
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
