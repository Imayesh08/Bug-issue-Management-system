import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Bug, KanbanSquare, BarChart3, Bell, Bot, UserCircle, LogOut, ChevronLeft, ChevronRight, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

const NAV = [
  { to:'/dashboard',     icon:LayoutDashboard, label:'Dashboard',     roles:['admin','developer','tester'] },
  { to:'/bugs',          icon:Bug,             label:'Bugs',          roles:['admin','developer','tester'] },
  { to:'/kanban',        icon:KanbanSquare,    label:'Sprint Board',  roles:['admin','developer'] },
  { to:'/analytics',     icon:BarChart3,       label:'Analytics',     roles:['admin'] },
  { to:'/notifications', icon:Bell,            label:'Notifications', roles:['admin','developer','tester'] },
  { to:'/ai',            icon:Bot,             label:'AI Assistant',  roles:['admin','developer'] },
  { to:'/leaderboard',   icon:Trophy,          label:'Leaderboard',   roles:['admin','developer','tester'] },
];

export default function Sidebar({ onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const links = NAV.filter(n => n.roles.includes(user?.role));

  const handleNav  = () => { if (onClose) onClose(); };
  const handleLogout = () => { logout(); navigate('/login'); if(onClose) onClose(); };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ duration:0.25, ease:'easeInOut' }}
      className="relative flex flex-col h-screen bg-white dark:bg-surface-900 border-r border-zinc-100 dark:border-zinc-800 overflow-hidden shrink-0"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-zinc-100 dark:border-zinc-800">
        <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-primary-500 rounded-xl flex items-center justify-center shadow-glow-sm shrink-0">
          <Bug size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-10}} transition={{duration:0.15}}>
              <p className="font-bold text-zinc-900 dark:text-white whitespace-nowrap text-sm">BugTracker</p>
              <p className="text-[10px] text-zinc-400 whitespace-nowrap">Issue Management</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
        {links.map(({ to, icon:Icon, label }) => (
          <NavLink key={to} to={to} onClick={handleNav} title={collapsed?label:undefined}
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
          >
            {({ isActive }) => (
              <>
                <div className={`shrink-0 w-5 h-5 flex items-center justify-center ${isActive ? 'text-primary-600 dark:text-primary-400' : ''}`}>
                  <Icon size={18} />
                </div>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="whitespace-nowrap">
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && !collapsed && (
                  <motion.div layoutId="activeIndicator" className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-zinc-100 dark:border-zinc-800 space-y-0.5">
        <NavLink to="/profile" onClick={handleNav} title={collapsed?'Profile':undefined}
          className={({ isActive }) => `nav-link ${isActive?'nav-link-active':''}`}>
          <UserCircle size={18} className="shrink-0" />
          <AnimatePresence>{!collapsed && <motion.span initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="whitespace-nowrap">Profile</motion.span>}</AnimatePresence>
        </NavLink>
        <button onClick={handleLogout} title={collapsed?'Logout':undefined}
          className="nav-link w-full text-left hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400">
          <LogOut size={18} className="shrink-0" />
          <AnimatePresence>{!collapsed && <motion.span initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="whitespace-nowrap">Logout</motion.span>}</AnimatePresence>
        </button>

        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="flex items-center gap-2.5 px-3 py-2 mt-1 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
              <Avatar name={user?.name} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-[10px] text-zinc-400 capitalize">{user?.role}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Collapse toggle */}
      <button onClick={()=>setCollapsed(c=>!c)}
        className="absolute -right-3 top-16 w-6 h-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-full hidden lg:flex items-center justify-center shadow-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 z-10 transition-colors">
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  );
}
