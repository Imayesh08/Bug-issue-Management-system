import { useState, useRef, useEffect } from 'react';
import { Bell, Sun, Moon, LogOut, ChevronDown, UserCircle, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NOTIFICATIONS } from '../../utils/dummyData';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Avatar from '../ui/Avatar';

const TYPE_ICON = { assign:'👤', status:'🔄', resolve:'✅', new:'🐛', priority:'⚠️' };
const drop = { hidden:{opacity:0,y:-8,scale:0.95}, visible:{opacity:1,y:0,scale:1} };

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);
  const [showUser,  setShowUser]  = useState(false);
  const [notifs,    setNotifs]    = useState(NOTIFICATIONS);
  const [search,    setSearch]    = useState('');
  const [showSearch,setShowSearch]= useState(false);
  const notifRef = useRef(null); const userRef = useRef(null);
  const unread = notifs.filter(n=>!n.read).length;

  useEffect(() => {
    const h = e => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (userRef.current  && !userRef.current.contains(e.target))  setShowUser(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const markAllRead = () => setNotifs(p=>p.map(n=>({...n,read:true})));
  const markRead    = id  => setNotifs(p=>p.map(n=>n.id===id?{...n,read:true}:n));

  return (
    <header className="h-14 md:h-16 bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between px-4 md:px-6 shrink-0 z-10">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden btn-ghost p-2"><Menu size={20} /></button>
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl px-3 py-2 w-64 group focus-within:ring-2 focus-within:ring-primary-500/30">
          <Search size={15} className="text-zinc-400 shrink-0" />
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search bugs..."
            className="bg-transparent text-sm text-zinc-700 dark:text-zinc-300 placeholder-zinc-400 outline-none w-full" />
          {search && <button onClick={()=>setSearch('')}><X size={13} className="text-zinc-400" /></button>}
        </div>
      </div>

      <div className="flex items-center gap-1">
        {/* Mobile search */}
        <button onClick={()=>setShowSearch(s=>!s)} className="md:hidden btn-ghost p-2"><Search size={18} /></button>

        {/* Dark mode */}
        <motion.button onClick={toggle} whileTap={{scale:0.9}} className="btn-ghost p-2">
          <AnimatePresence mode="wait">
            <motion.div key={dark?'sun':'moon'} initial={{rotate:-90,opacity:0}} animate={{rotate:0,opacity:1}} exit={{rotate:90,opacity:0}} transition={{duration:0.2}}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </motion.div>
          </AnimatePresence>
        </motion.button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <motion.button whileTap={{scale:0.9}} onClick={()=>{setShowNotif(s=>!s);setShowUser(false);}} className="btn-ghost p-2 relative">
            <Bell size={18} />
            {unread>0 && (
              <motion.span initial={{scale:0}} animate={{scale:1}} className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unread}
              </motion.span>
            )}
          </motion.button>
          <AnimatePresence>
            {showNotif && (
              <motion.div variants={drop} initial="hidden" animate="visible" exit="hidden" transition={{duration:0.15}}
                className="absolute right-0 top-12 w-80 card shadow-card-lg z-50 p-0 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="font-semibold text-sm text-zinc-900 dark:text-white">Notifications
                    {unread>0 && <span className="ml-2 text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-1.5 py-0.5 rounded-full">{unread} new</span>}
                  </span>
                  {unread>0 && <button onClick={markAllRead} className="text-xs text-primary-600 hover:underline">Mark all read</button>}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifs.map(n=>(
                    <div key={n.id} onClick={()=>markRead(n.id)}
                      className={`flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800 border-b border-zinc-50 dark:border-zinc-800/50 last:border-0 transition-colors ${!n.read?'bg-primary-50/50 dark:bg-primary-900/10':''}`}>
                      <span className="text-base shrink-0 mt-0.5">{TYPE_ICON[n.type]}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-snug ${!n.read?'font-semibold text-zinc-900 dark:text-white':'text-zinc-600 dark:text-zinc-400'}`}>{n.message}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">{n.time}</p>
                      </div>
                      {!n.read && <span className="w-2 h-2 bg-primary-500 rounded-full shrink-0 mt-1.5" />}
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2.5 border-t border-zinc-100 dark:border-zinc-800">
                  <button onClick={()=>{navigate('/notifications');setShowNotif(false);}} className="text-xs text-primary-600 hover:underline w-full text-center font-medium">View all →</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div className="relative ml-1" ref={userRef}>
          <button onClick={()=>{setShowUser(s=>!s);setShowNotif(false);}} className="flex items-center gap-2 px-2 md:px-3 py-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <Avatar name={user?.name} size="sm" />
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-tight">{user?.name}</p>
              <p className="text-[10px] text-zinc-400 capitalize leading-tight">{user?.role}</p>
            </div>
            <ChevronDown size={13} className="text-zinc-400 hidden md:block" />
          </button>
          <AnimatePresence>
            {showUser && (
              <motion.div variants={drop} initial="hidden" animate="visible" exit="hidden" transition={{duration:0.15}}
                className="absolute right-0 top-12 w-52 card shadow-card-lg z-50 p-2">
                <div className="flex items-center gap-3 px-3 py-2.5 border-b border-zinc-100 dark:border-zinc-800 mb-1">
                  <Avatar name={user?.name} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white truncate">{user?.name}</p>
                    <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
                    <span className="inline-block mt-0.5 text-[10px] bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded-full capitalize font-medium">{user?.role}</span>
                  </div>
                </div>
                <button onClick={()=>{navigate('/profile');setShowUser(false);}} className="btn-ghost w-full justify-start text-sm py-2"><UserCircle size={14} /> View Profile</button>
                <button onClick={()=>{logout();navigate('/login');}} className="btn-ghost w-full justify-start text-sm py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600"><LogOut size={14} /> Logout</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
