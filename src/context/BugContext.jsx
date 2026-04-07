import { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { BUGS } from '../utils/dummyData';
import { classifySeverity, suggestFix } from '../utils/helpers';
import { autoAssignBug } from '../utils/autoAssign';
import toast from 'react-hot-toast';

const BugContext = createContext(null);

// ── localStorage persistence ──────────────────────────────────────────────────
const STORAGE_KEY = 'bt_bugs';
const COMMENTS_KEY = 'bt_comments';
const ACTIVITY_KEY = 'bt_activity';

const load = (key, fallback) => {
  try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch { return fallback; }
};
const save = (key, data) => {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
};

// ── Smart AI prioritization ───────────────────────────────────────────────────
const smartPrioritize = (bugData) => {
  const severity = classifySeverity(`${bugData.title} ${bugData.description || ''}`);
  const priorityMap = { Critical: 'critical', High: 'high', Medium: 'medium', Low: 'low' };
  return priorityMap[severity.level] || bugData.priority || 'medium';
};

export function BugProvider({ children }) {
  const [bugs,     setBugs]     = useState(() => load(STORAGE_KEY, BUGS));
  const [comments, setComments] = useState(() => load(COMMENTS_KEY, {}));
  const [activity, setActivity] = useState(() => load(ACTIVITY_KEY, []));
  const [loading,  setLoading]  = useState(false);
  const bugsRef = useRef(bugs);
  useEffect(() => { bugsRef.current = bugs; }, [bugs]);

  // Persist to localStorage on change
  useEffect(() => { save(STORAGE_KEY, bugs); }, [bugs]);
  useEffect(() => { save(COMMENTS_KEY, comments); }, [comments]);
  useEffect(() => { save(ACTIVITY_KEY, activity); }, [activity]);

  // ── Activity logger ───────────────────────────────────────────────────────
  const logActivity = useCallback((action, user, bugId, bugTitle, meta = {}) => {
    const entry = {
      id:       Date.now(),
      action,
      user,
      bugId,
      bugTitle,
      timestamp: new Date().toISOString(),
      ...meta,
    };
    setActivity(prev => [entry, ...prev].slice(0, 100));
    return entry;
  }, []);

  // ── Add bug with smart AI prioritization + auto-assignment ──────────────
  const addBug = useCallback((bugData, reporterName) => {
    const aiPriority = smartPrioritize(bugData);

    // Run auto-assignment engine — use pre-accepted assignee if provided
    let finalAssignee = bugData.assignee || null;
    let assignmentResult = null;
    if (!finalAssignee) {
      assignmentResult = autoAssignBug(
        { ...bugData, priority: aiPriority },
        bugsRef.current
      );
      finalAssignee = assignmentResult?.assigned || null;
    }

    const newBug = {
      id:               Date.now(),
      title:            bugData.title,
      description:      bugData.description || '',
      priority:         aiPriority,
      status:           'open',
      assignee:         finalAssignee,
      reporter:         reporterName || 'Unknown',
      created:          new Date().toISOString(),
      updatedAt:        new Date().toISOString(),
      tags:             typeof bugData.tags === 'string'
                          ? bugData.tags.split(',').map(t => t.trim()).filter(Boolean)
                          : bugData.tags || [],
      aiSuggested:      aiPriority !== (bugData.priority || 'medium'),
      autoAssigned:     !!assignmentResult,
      assignmentScore:  assignmentResult?.confidence || null,
      assignmentReason: assignmentResult?.reason || null,
      suggestedFix:     suggestFix(`${bugData.title} ${bugData.description || ''}`),
    };

    setBugs(prev => [newBug, ...prev]);
    logActivity('reported', reporterName, newBug.id, newBug.title);
    if (newBug.autoAssigned && finalAssignee) {
      logActivity(`auto-assigned to ${finalAssignee}`, 'AI Engine', newBug.id, newBug.title);
    }

    // Toast with assignment info
    const msg = newBug.autoAssigned && finalAssignee
      ? `Bug reported & auto-assigned to ${finalAssignee} 🤖`
      : 'Bug reported successfully!';
    toast.success(msg);
    return newBug;
  }, [logActivity]);

  // ── Update status ─────────────────────────────────────────────────────────
  const updateStatus = useCallback((id, status, userName = 'System') => {
    const bug = bugsRef.current.find(b => b.id === id || b._id === id);
    setBugs(prev => prev.map(b =>
      (b.id === id || b._id === id)
        ? { ...b, status, updatedAt: new Date().toISOString() }
        : b
    ));
    if (bug) logActivity(`changed status to ${status}`, userName, id, bug.title, { oldStatus: bug.status, newStatus: status });
    if (status === 'resolved' && bug) {
      const pts = { critical: 100, high: 50, medium: 25, low: 10 }[bug.priority] || 10;
      toast.success(`Resolved! +${pts} pts 🌟`, { icon: '✅' });
    } else {
      toast.success('Status updated');
    }
  }, [logActivity]);

  // ── Update any bug field ──────────────────────────────────────────────────
  const updateBug = useCallback((id, updates, userName = 'System') => {
    const bug = bugsRef.current.find(b => b.id === id || b._id === id);
    setBugs(prev => prev.map(b =>
      (b.id === id || b._id === id)
        ? { ...b, ...updates, updatedAt: new Date().toISOString() }
        : b
    ));
    if (bug) logActivity('updated bug', userName, id, bug.title, updates);
  }, [logActivity]);

  // ── Delete bug ────────────────────────────────────────────────────────────
  const deleteBug = useCallback((id, userName = 'System') => {
    const bug = bugsRef.current.find(b => b.id === id || b._id === id);
    setBugs(prev => prev.filter(b => b.id !== id && b._id !== id));
    if (bug) logActivity('deleted bug', userName, id, bug.title);
    toast.success('Bug deleted');
  }, [logActivity]);

  // ── Comments ──────────────────────────────────────────────────────────────
  const addComment = useCallback((bugId, text, author) => {
    const comment = {
      id:        Date.now(),
      text,
      author,
      timestamp: new Date().toISOString(),
      mentions:  (text.match(/@(\w+)/g) || []).map(m => m.slice(1)),
    };
    setComments(prev => ({
      ...prev,
      [bugId]: [...(prev[bugId] || []), comment],
    }));
    const bug = bugsRef.current.find(b => b.id === bugId || b._id === bugId);
    if (bug) logActivity('commented', author, bugId, bug.title, { comment: text });
    toast.success('Comment added');
    return comment;
  }, [logActivity]);

  const getComments = useCallback((bugId) => comments[bugId] || [], [comments]);

  // ── Computed stats ────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:      bugs.length,
    open:       bugs.filter(b => b.status === 'open').length,
    inProgress: bugs.filter(b => b.status === 'in-progress').length,
    resolved:   bugs.filter(b => b.status === 'resolved').length,
    critical:   bugs.filter(b => b.priority === 'critical').length,
    resolutionRate: bugs.length
      ? Math.round((bugs.filter(b => b.status === 'resolved').length / bugs.length) * 100)
      : 0,
  }), [bugs]);

  // ── Team workload ─────────────────────────────────────────────────────────
  const teamWorkload = useMemo(() => {
    const devs = ['Dave Dev', 'Alice Admin', 'Tina Tester'];
    return devs.map(dev => ({
      name:     dev,
      assigned: bugs.filter(b => b.assignee === dev).length,
      resolved: bugs.filter(b => b.assignee === dev && b.status === 'resolved').length,
      open:     bugs.filter(b => b.assignee === dev && b.status === 'open').length,
    }));
  }, [bugs]);

  return (
    <BugContext.Provider value={{
      bugs, loading, stats, activity, teamWorkload,
      addBug, updateStatus, updateBug, deleteBug,
      addComment, getComments,
    }}>
      {children}
    </BugContext.Provider>
  );
}

export const useBugs = () => {
  const ctx = useContext(BugContext);
  if (!ctx) throw new Error('useBugs outside BugProvider');
  return ctx;
};
