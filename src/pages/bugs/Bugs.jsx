import { useState, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, Search, Filter, X, Send, ChevronUp, ChevronDown, Download, Mic, MicOff, Sparkles } from 'lucide-react';
import { useBugs } from '../../context/BugContext';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../context/RealtimeContext';
import { useDebounce } from '../../hooks';
import { priorityColor, statusColor, capitalize, formatDate, timeAgo, exportBugsToCSV, priorityDot, classifySeverity } from '../../utils/helpers';
import { autoAssignBug } from '../../utils/autoAssign';
import Avatar from '../../components/ui/Avatar';
import BugDetailModal from '../../components/ui/BugDetailModal';
import AssignmentPreview from '../../components/ui/AssignmentPreview';
import { TableSkeleton } from '../../components/ui/Skeleton';
import toast from 'react-hot-toast';

const EMPTY = { title: '', description: '', priority: 'medium', tags: '' };
const PRIORITIES = ['all', 'critical', 'high', 'medium', 'low'];
const STATUSES   = ['all', 'open', 'in-progress', 'resolved'];

export default function Bugs() {
  const { user } = useAuth();
  const { bugs, loading, addBug, updateStatus, deleteBug } = useBugs();
  const { emit } = useRealtime();

  const [search,    setSearch]    = useState('');
  const [fPriority, setFPriority] = useState('all');
  const [fStatus,   setFStatus]   = useState('all');
  const [fAssignee, setFAssignee] = useState('all');
  const [sort,      setSort]      = useState({ field: 'created', dir: 'desc' });
  const [showForm,  setShowForm]  = useState(false);
  const [form,      setForm]      = useState(EMPTY);
  const [errors,    setErrors]    = useState({});
  const [selectedBug,      setSelectedBug]      = useState(null);
  const [isListening,      setIsListening]      = useState(false);
  const [aiPreview,        setAiPreview]        = useState(null);
  const [assignmentResult, setAssignmentResult] = useState(null);
  const [acceptedAssignee, setAcceptedAssignee] = useState(null);
  const recognitionRef = useRef(null);

  const dSearch   = useDebounce(search, 250);
  const assignees = useMemo(() => ['all', ...new Set(bugs.map(b => b.assignee).filter(Boolean))], [bugs]);

  const filtered = useMemo(() =>
    bugs.filter(b => {
      const ms = b.title.toLowerCase().includes(dSearch.toLowerCase()) ||
                 (b.description || '').toLowerCase().includes(dSearch.toLowerCase());
      return ms &&
        (fPriority === 'all' || b.priority === fPriority) &&
        (fStatus   === 'all' || b.status   === fStatus) &&
        (fAssignee === 'all' || b.assignee === fAssignee);
    }).sort((a, b) => {
      const o = sort.dir === 'asc' ? 1 : -1;
      if (sort.field === 'priority') {
        const r = { critical: 4, high: 3, medium: 2, low: 1 };
        return (r[a.priority] - r[b.priority]) * o;
      }
      return (a[sort.field] > b[sort.field] ? 1 : -1) * o;
    }),
    [bugs, dSearch, fPriority, fStatus, fAssignee, sort]
  );

  const toggleSort = f => setSort(s => s.field === f ? { ...s, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field: f, dir: 'desc' });
  const SortIcon = ({ f }) => sort.field !== f ? null : sort.dir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;

  // ── Auto-assignment preview — runs whenever title or description changes ────
  const runAssignment = useCallback((formData) => {
    const text = `${formData.title} ${formData.description || ''}`;
    if (text.trim().length < 8) { setAssignmentResult(null); return; }
    const result = autoAssignBug(
      { title: formData.title, description: formData.description, priority: formData.priority, tags: formData.tags },
      bugs
    );
    setAssignmentResult(result);
    setAcceptedAssignee(null);
  }, [bugs]);

  // ── Voice input ────────────────────────────────────────────────────────────
  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      toast.error('Voice input not supported in this browser');
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = e => {
      const transcript = e.results[0][0].transcript;
      setForm(f => ({ ...f, title: transcript }));
      // Auto-classify from voice
      const severity = classifySeverity(transcript);
      setAiPreview(severity);
      setForm(f => ({ ...f, priority: severity.level.toLowerCase() }));
      toast.success('Voice captured! AI classified severity.');
    };
    recognition.onerror = () => { setIsListening(false); toast.error('Voice recognition failed'); };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    toast('Listening... speak your bug description', { icon: '🎤' });
  };

  // ── Form ───────────────────────────────────────────────────────────────────
  const handleTitleChange = (e) => {
    const val = e.target.value;
    const updated = { ...form, title: val };
    setForm(updated);
    setErrors(er => ({ ...er, title: '' }));
    if (val.length > 10) {
      const severity = classifySeverity(val);
      setAiPreview(severity);
    } else {
      setAiPreview(null);
    }
    runAssignment(updated);
  };

  const handleDescriptionChange = (e) => {
    const updated = { ...form, description: e.target.value };
    setForm(updated);
    setErrors(er => ({ ...er, description: '' }));
    runAssignment(updated);
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Required';
    if (!form.description.trim()) e.description = 'Required';
    return e;
  };

  const handleSubmit = e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    // Pass accepted assignee so BugContext uses it instead of re-running engine
    addBug({ ...form, assignee: acceptedAssignee || undefined }, user?.name);
    emit('bug_created', { bugTitle: form.title, user: user?.name, priority: form.priority });
    setForm(EMPTY);
    setAiPreview(null);
    setAssignmentResult(null);
    setAcceptedAssignee(null);
    setShowForm(false);
  };

  const set = f => e => {
    const updated = { ...form, [f]: e.target.value };
    setForm(updated);
    setErrors(p => ({ ...p, [f]: '' }));
    if (f === 'priority') runAssignment(updated);
  };
  const canEdit = user?.role === 'admin' || user?.role === 'developer';
  const hasFilters = search || fPriority !== 'all' || fStatus !== 'all' || fAssignee !== 'all';
  const clearFilters = () => { setSearch(''); setFPriority('all'); setFStatus('all'); setFAssignee('all'); };

  if (loading) return <TableSkeleton rows={6} />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Bug Tracker</h1>
          <p className="text-zinc-500 text-sm mt-0.5">{filtered.length} of {bugs.length} bugs · click any row to open</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => { if (!filtered.length) { toast.error('No bugs to export'); return; } exportBugsToCSV(filtered); toast.success(`Exported ${filtered.length} bugs`); }}
            className="btn-secondary text-sm"><Download size={14} />Export CSV</button>
          <button onClick={() => setShowForm(s => !s)} className="btn-primary text-sm">
            <PlusCircle size={15} />Report Bug
          </button>
        </div>
      </div>

      {/* Report form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="card overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-zinc-900 dark:text-white">Report a New Bug</h3>
              <button onClick={() => setShowForm(false)} className="btn-ghost p-1"><X size={16} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Title *
                    {aiPreview && (
                      <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-semibold ${aiPreview.color}`}>
                        🤖 AI: {aiPreview.level}
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <input value={form.title} onChange={handleTitleChange} placeholder="Short descriptive title" className="input pr-10" />
                    <button type="button" onClick={toggleVoice}
                      className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-zinc-400 hover:text-primary-600'}`}>
                      {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                    </button>
                  </div>
                  {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                  <p className="text-xs text-zinc-400 mt-1">💡 Click the mic to use voice input — AI will auto-classify severity</p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Description *</label>
                  <textarea value={form.description} onChange={handleDescriptionChange} rows={3}
                    placeholder="Steps to reproduce, expected vs actual behavior..." className="input resize-none" />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Priority</label>
                  <select value={form.priority} onChange={set('priority')} className="input">
                    {['low', 'medium', 'high', 'critical'].map(p => <option key={p} value={p}>{capitalize(p)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Tags</label>
                  <input value={form.tags} onChange={set('tags')} placeholder="auth, ui, api" className="input" />
                </div>
              </div>

              {/* Auto-assignment preview */}
              <AnimatePresence>
                {assignmentResult && (
                  <AssignmentPreview
                    result={assignmentResult}
                    onAccept={(name) => setAcceptedAssignee(name)}
                    onOverride={(name) => setAcceptedAssignee(name)}
                    onRerun={() => runAssignment(form)}
                  />
                )}
              </AnimatePresence>

              <div className="flex gap-3">
                <button type="submit" className="btn-primary"><Send size={14} />Submit</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search bugs..." className="input pl-10" />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={14} className="text-zinc-400 shrink-0" />
          {[
            { v: fPriority, set: setFPriority, opts: PRIORITIES, label: 'Priority' },
            { v: fStatus,   set: setFStatus,   opts: STATUSES,   label: 'Status' },
            { v: fAssignee, set: setFAssignee, opts: assignees,  label: 'Assignee' },
          ].map(({ v, set: s, opts, label }) => (
            <select key={label} value={v} onChange={e => s(e.target.value)} className="input w-auto text-sm py-2">
              {opts.map(o => <option key={o} value={o}>{o === 'all' ? `All ${label}s` : capitalize(o)}</option>)}
            </select>
          ))}
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost text-xs py-1.5 px-3 text-primary-600">
              <X size={12} />Clear
            </button>
          )}
        </div>
      </div>

      {/* Desktop table */}
      <div className="card p-0 overflow-hidden hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800">
                {[['#', ''], ['Title', 'title'], ['Priority', 'priority'], ['Status', ''], ['Assignee', ''], ['Created', 'created'], canEdit && ['Actions', '']].filter(Boolean).map(([h, f]) => (
                  <th key={h} onClick={f ? () => toggleSort(f) : undefined}
                    className={`text-left px-6 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wide ${f ? 'cursor-pointer hover:text-zinc-700 dark:hover:text-zinc-300 select-none' : ''}`}>
                    <span className="flex items-center gap-1">{h}{f && <SortIcon f={f} />}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
              <AnimatePresence>
                {filtered.map(bug => (
                  <motion.tr key={bug.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={() => setSelectedBug(bug)}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors cursor-pointer">
                    <td className="px-6 py-3.5 text-zinc-400 font-mono text-xs">#{bug.id}</td>
                    <td className="px-6 py-3.5 max-w-xs">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${priorityDot[bug.priority]}`} />
                        <div className="min-w-0">
                          <p className="font-medium text-zinc-900 dark:text-white truncate">{bug.title}</p>
                          <div className="flex gap-1 mt-0.5 flex-wrap">
                            {bug.aiSuggested && <span className="text-[10px] bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-1.5 py-0.5 rounded-md">🤖 AI</span>}
                            {bug.autoAssigned && <span className="text-[10px] bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 px-1.5 py-0.5 rounded-md" title={bug.assignmentReason}>⚡ Auto-assigned</span>}
                            {bug.tags?.map(t => <span key={t} className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded-md">{t}</span>)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5"><span className={`badge ${priorityColor[bug.priority]}`}>{capitalize(bug.priority)}</span></td>
                    <td className="px-6 py-3.5" onClick={e => e.stopPropagation()}>
                      {canEdit ? (
                        <select value={bug.status} onChange={e => { updateStatus(bug.id || bug._id, e.target.value, user?.name); emit('bug_status_changed', { bugTitle: bug.title, newStatus: e.target.value, user: user?.name }); }}
                          className={`badge border-0 cursor-pointer bg-transparent ${statusColor[bug.status]}`}>
                          {['open', 'in-progress', 'resolved'].map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
                        </select>
                      ) : <span className={`badge ${statusColor[bug.status]}`}>{capitalize(bug.status)}</span>}
                    </td>
                    <td className="px-6 py-3.5">
                      {bug.assignee
                        ? <div className="flex items-center gap-2"><Avatar name={bug.assignee} size="xs" /><span className="text-xs text-zinc-500">{bug.assignee}</span></div>
                        : <span className="text-zinc-400 text-xs">—</span>
                      }
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-xs text-zinc-400 whitespace-nowrap">{formatDate(bug.created)}</p>
                      <p className="text-[10px] text-zinc-300 dark:text-zinc-600">{timeAgo(bug.created)}</p>
                    </td>
                    {canEdit && (
                      <td className="px-6 py-3.5" onClick={e => e.stopPropagation()}>
                        <button onClick={() => deleteBug(bug.id || bug._id, user?.name)}
                          className="text-xs text-red-500 hover:text-red-700 hover:underline">Delete</button>
                      </td>
                    )}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Search size={24} className="text-zinc-400" />
              </div>
              <p className="text-zinc-500 font-medium">No bugs match your filters</p>
              {hasFilters && <button onClick={clearFilters} className="text-primary-600 text-xs hover:underline mt-2">Clear filters</button>}
            </div>
          )}
        </div>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        <AnimatePresence>
          {filtered.map(bug => (
            <motion.div key={bug.id} layout initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedBug(bug)} className="card py-4 space-y-3 cursor-pointer active:scale-[0.99]">
              <div className="flex items-start justify-between gap-2">
                <p className="font-medium text-zinc-900 dark:text-white text-sm">{bug.title}</p>
                <span className={`badge shrink-0 ${priorityColor[bug.priority]}`}>{capitalize(bug.priority)}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`badge ${statusColor[bug.status]}`}>{capitalize(bug.status)}</span>
                {bug.assignee && <div className="flex items-center gap-1"><Avatar name={bug.assignee} size="xs" /><span className="text-xs text-zinc-500">{bug.assignee}</span></div>}
                {bug.aiSuggested && <span className="text-[10px] bg-primary-100 text-primary-600 px-1.5 py-0.5 rounded-md">🤖 AI</span>}
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>{timeAgo(bug.created)}</span>
                {canEdit && <button onClick={e => { e.stopPropagation(); deleteBug(bug.id, user?.name); }} className="text-red-500 hover:underline">Delete</button>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Bug detail modal */}
      {selectedBug && <BugDetailModal bug={selectedBug} onClose={() => setSelectedBug(null)} />}
    </div>
  );
}
