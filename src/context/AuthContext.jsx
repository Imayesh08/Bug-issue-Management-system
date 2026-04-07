import { createContext, useContext, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

// ── localStorage keys ─────────────────────────────────────────────────────────
const KEYS = {
  users:       'bt_users',
  currentUser: 'user',
  token:       'token',
};

// ── Built-in demo accounts (always available) ─────────────────────────────────
const DEMO_USERS = [
  { id: 'demo-1', name: 'Alice Admin',  email: 'admin@demo.com',  password: 'password', role: 'admin' },
  { id: 'demo-2', name: 'Dave Dev',     email: 'dev@demo.com',    password: 'password', role: 'developer' },
  { id: 'demo-3', name: 'Tina Tester',  email: 'tester@demo.com', password: 'password', role: 'tester' },
];

// ── localStorage helpers ──────────────────────────────────────────────────────
const getStoredUsers = () => {
  try {
    const raw = localStorage.getItem(KEYS.users);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveStoredUsers = (users) => {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
};

// All users = demo + registered
const getAllUsers = () => [...DEMO_USERS, ...getStoredUsers()];

const persistSession = (user) => {
  const { password: _, ...safe } = user;
  const token = btoa(JSON.stringify({ id: safe.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }));
  localStorage.setItem(KEYS.token, token);
  localStorage.setItem(KEYS.currentUser, JSON.stringify(safe));
  return safe;
};

// ── Provider ──────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(KEYS.currentUser);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  // ── Register ────────────────────────────────────────────────────────────────
  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    // Simulate async delay for UX
    await new Promise(r => setTimeout(r, 600));

    try {
      const allUsers = getAllUsers();

      // Check duplicate email
      const exists = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        toast.error('An account with this email already exists');
        throw new Error('User already exists');
      }

      // Create new user — default role is tester
      const newUser = {
        id:       `user-${Date.now()}`,
        name:     name.trim(),
        email:    email.toLowerCase().trim(),
        password,
        role:     'tester',
      };

      // Save to localStorage
      const stored = getStoredUsers();
      saveStoredUsers([...stored, newUser]);

      // Auto-login after register
      const safe = persistSession(newUser);
      setUser(safe);
      toast.success('Account created! Welcome 🎉');
      return safe;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Login ───────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));

    try {
      const allUsers = getAllUsers();
      const found = allUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (!found) {
        toast.error('Invalid email or password');
        throw new Error('Invalid credentials');
      }

      const safe = persistSession(found);
      setUser(safe);
      toast.success(`Welcome back, ${safe.name}!`);
      return safe;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem(KEYS.token);
    localStorage.removeItem(KEYS.currentUser);
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  // ── Update current user ─────────────────────────────────────────────────────
  const updateUser = useCallback((updates) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      localStorage.setItem(KEYS.currentUser, JSON.stringify(updated));

      // Also update in stored users list if it's a registered user
      const stored = getStoredUsers();
      const idx = stored.findIndex(u => u.id === updated.id);
      if (idx !== -1) {
        stored[idx] = { ...stored[idx], ...updates };
        saveStoredUsers(stored);
      }
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
