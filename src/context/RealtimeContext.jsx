/**
 * RealtimeContext — simulates Socket.io real-time events using:
 * - BroadcastChannel API (cross-tab sync, works without a server)
 * - setTimeout-based event simulation for live feel
 * When a real backend with Socket.io is connected, swap the
 * BroadcastChannel calls for socket.emit() / socket.on()
 */
import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Bell, Bug, CheckCircle, ArrowRight } from 'lucide-react';

const RealtimeContext = createContext(null);
const CHANNEL = 'bugtracker_realtime';
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001';

// Active users simulation
const ONLINE_USERS = ['Alice Admin', 'Dave Dev', 'Tina Tester'];

export function RealtimeProvider({ children }) {
  const [onlineUsers,    setOnlineUsers]    = useState(ONLINE_USERS);
  const [liveEvents,     setLiveEvents]     = useState([]);
  const [unreadCount,    setUnreadCount]    = useState(0);
  const [viewersByBug,   setViewersByBug]   = useState({}); // {bugId: [names]}
  const [editingByBug,   setEditingByBug]   = useState({}); // {bugId: [names]}
  const [typingByBug,    setTypingByBug]    = useState({}); // {bugId: [names]}
  const [socketConnected, setSocketConnected] = useState(false);
  const channelRef = useRef(null);
  const socketRef  = useRef(null);
  const clientIdRef = useRef(crypto.randomUUID?.() || `client-${Date.now()}`);
  const activeBugsRef = useRef(new Set());
  const typingTimers = useRef({});
  const listenerRef = useRef(null);

  // ── BroadcastChannel setup (cross-tab real-time) ──────────────────────────
  useEffect(() => {
    channelRef.current = new BroadcastChannel(CHANNEL);
    channelRef.current.onmessage = (e) => handleInbound(e.data, 'broadcast');
    return () => channelRef.current?.close();
  }, []);

  // ── Socket.io connection (server-backed real-time) ────────────────────────
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 800,
    });

    socketRef.current = socket;

    socket.on('connect',   () => setSocketConnected(true));
    socket.on('disconnect',() => setSocketConnected(false));
    socket.on('connect_error', () => setSocketConnected(false));

    // Server relays collaboration + feed events
    socket.on('collab:event', (evt) => handleInbound(evt, 'socket'));
    socket.on('realtime:event', (evt) => handleInbound(evt, 'socket'));

    return () => {
      socket.removeAllListeners();
      socket.close();
    };
  }, []);

  const handleIncomingEvent = useCallback((event) => {
    setLiveEvents(prev => [event, ...prev].slice(0, 50));

    // Show toast for relevant events
    if (event.type === 'bug_status_changed') {
      toast(`Bug "${event.bugTitle}" → ${event.newStatus}`, {
        icon: '🔄',
        style: { borderRadius: '12px', fontSize: '13px' },
      });
      setUnreadCount(c => c + 1);
    }
    if (event.type === 'bug_created') {
      toast(`New bug reported: "${event.bugTitle}"`, {
        icon: '🐛',
        style: { borderRadius: '12px', fontSize: '13px' },
      });
      setUnreadCount(c => c + 1);
    }
    if (event.type === 'comment_added') {
      toast(`${event.author} commented on "${event.bugTitle}"`, {
        icon: '💬',
        style: { borderRadius: '12px', fontSize: '13px' },
      });
    }
  }, []);

  // ── Apply collaboration events locally ────────────────────────────────────
  const handleCollabEvent = useCallback((event) => {
    if (!event || !event.type) return;
    if (event.clientId && event.clientId === clientIdRef.current && event.source !== 'remote') {
      // Already applied optimistically for this client
    }

    if (['bug_status_changed', 'bug_created', 'comment_added'].includes(event.type)) {
      handleIncomingEvent(event);
      return;
    }

    const { bugId, user } = event;
    const bugKey = bugId ?? 'unknown';

    if (event.type === 'presence') {
      setViewersByBug(prev => {
        const set = new Set(prev[bugKey] || []);
        if (event.action === 'join') set.add(user); else set.delete(user);
        return { ...prev, [bugKey]: Array.from(set) };
      });
    }

    if (event.type === 'editing') {
      setEditingByBug(prev => {
        const set = new Set(prev[bugKey] || []);
        if (event.isEditing) set.add(user); else set.delete(user);
        return { ...prev, [bugKey]: Array.from(set) };
      });
    }

    if (event.type === 'typing') {
      setTypingByBug(prev => {
        const unique = new Set([...(prev[bugKey] || []), user]);
        return { ...prev, [bugKey]: Array.from(unique) };
      });

      const key = `${bugKey}-${user}`;
      clearTimeout(typingTimers.current[key]);
      typingTimers.current[key] = setTimeout(() => {
        setTypingByBug(prev => {
          const list = prev[bugKey] || [];
          const next = list.filter(u => u !== user);
          if (!next.length) {
            const { [bugKey]: _, ...rest } = prev;
            return rest;
          }
          return { ...prev, [bugKey]: next };
        });
      }, 1800);
    }
  }, [handleIncomingEvent]);

  const handleInbound = useCallback((event, source) => {
    if (!event) return;
    handleCollabEvent({ ...event, source: source || 'remote' });
  }, [handleCollabEvent]);

  // ── Emit to socket + BroadcastChannel with optimistic local apply ─────────
  const dispatchCollab = useCallback((type, payload) => {
    const event = {
      type,
      ...payload,
      timestamp: new Date().toISOString(),
      id: payload?.id || Date.now(),
      clientId: clientIdRef.current,
    };

    // local optimistic
    handleCollabEvent({ ...event, source: 'local' });

    // broadcast to other tabs
    channelRef.current?.postMessage(event);

    // send to server if available
    if (socketRef.current?.connected) {
      socketRef.current.emit('collab:event', event);
    }
  }, [handleCollabEvent]);

  // ── Emit feed event (still supports legacy broadcast simulation) ─────────
  const emit = useCallback((type, payload) => {
    dispatchCollab(type, payload);
  }, [dispatchCollab]);

  // ── Collaboration helpers --------------------------------------------------
  const joinBug = useCallback((bugId, user) => {
    if (!bugId || !user) return;
    activeBugsRef.current.add(bugId);
    dispatchCollab('presence', { bugId, user, action: 'join' });
  }, [dispatchCollab]);

  const leaveBug = useCallback((bugId, user) => {
    if (!bugId || !user) return;
    activeBugsRef.current.delete(bugId);
    dispatchCollab('presence', { bugId, user, action: 'leave' });
    dispatchCollab('editing',  { bugId, user, isEditing: false });
  }, [dispatchCollab]);

  const setEditing = useCallback((bugId, user, isEditing) => {
    if (!bugId || !user) return;
    dispatchCollab('editing', { bugId, user, isEditing });
  }, [dispatchCollab]);

  const sendTyping = useCallback((bugId, user) => {
    if (!bugId || !user) return;
    dispatchCollab('typing', { bugId, user });
  }, [dispatchCollab]);

  // Leave joined bugs when tab closes
  useEffect(() => {
    const handleUnload = () => {
      activeBugsRef.current.forEach(bugId => {
        dispatchCollab('presence', { bugId, user: 'Anonymous', action: 'leave' });
      });
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [dispatchCollab]);

  // ── Simulate live activity from other users ───────────────────────────────
  useEffect(() => {
    const SIMULATED = [
      { delay: 15000, event: { type: 'bug_status_changed', bugTitle: 'Login page crashes on mobile', newStatus: 'in-progress', user: 'Dave Dev' } },
      { delay: 30000, event: { type: 'comment_added',      bugTitle: 'Dashboard charts not rendering', author: 'Alice Admin', comment: 'Looking into this now.' } },
      { delay: 45000, event: { type: 'bug_created',        bugTitle: 'Search results not paginating', user: 'Tina Tester', priority: 'medium' } },
      { delay: 60000, event: { type: 'bug_status_changed', bugTitle: 'API timeout on large datasets', newStatus: 'resolved', user: 'Dave Dev' } },
    ];

    const timers = SIMULATED.map(({ delay, event }) =>
      setTimeout(() => emit(event.type, event), delay)
    );
    return () => timers.forEach(clearTimeout);
  }, [emit]);

  // ── Presence: simulate users going online/offline ─────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineUsers(prev => {
        const all = ONLINE_USERS;
        // Randomly toggle one user's presence
        const idx = Math.floor(Math.random() * all.length);
        const user = all[idx];
        return prev.includes(user)
          ? prev.filter(u => u !== user)
          : [...prev, user];
      });
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  const clearUnread = useCallback(() => setUnreadCount(0), []);

  return (
    <RealtimeContext.Provider value={{
      onlineUsers,
      liveEvents,
      unreadCount,
      viewersByBug,
      editingByBug,
      typingByBug,
      socketConnected,
      clearUnread,
      emit,
      joinBug,
      leaveBug,
      setEditing,
      sendTyping,
    }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export const useRealtime = () => {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error('useRealtime outside RealtimeProvider');
  return ctx;
};
