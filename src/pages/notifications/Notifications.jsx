import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { NOTIFICATIONS } from '../../utils/dummyData';
import toast from 'react-hot-toast';

const TYPE_ICON  = { assign:'👤', status:'🔄', resolve:'✅', new:'🐛', priority:'⚠️' };
const TYPE_LABEL = { assign:'Assignment', status:'Status Update', resolve:'Resolved', new:'New Bug', priority:'Priority' };
const FILTERS    = ['all','assign','status','resolve','new','priority'];

export default function Notifications() {
  const [notifs, setNotifs] = useState(NOTIFICATIONS);
  const [filter, setFilter] = useState('all');
  const unread   = notifs.filter(n=>!n.read).length;
  const filtered = notifs.filter(n=>filter==='all'||n.type===filter);
  const markRead    = id  => setNotifs(p=>p.map(n=>n.id===id?{...n,read:true}:n));
  const markAllRead = ()  => { setNotifs(p=>p.map(n=>({...n,read:true}))); toast.success('All marked as read'); };
  const del         = id  => setNotifs(p=>p.filter(n=>n.id!==id));
  const clearAll    = ()  => { setNotifs([]); toast.success('Cleared'); };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Notifications</h1>
          <p className="text-zinc-500 text-sm mt-0.5">{unread>0?`${unread} unread`:'All caught up!'}</p>
        </div>
        <div className="flex gap-2">
          {unread>0&&<button onClick={markAllRead} className="btn-secondary text-sm"><CheckCheck size={14}/>Mark all read</button>}
          {notifs.length>0&&<button onClick={clearAll} className="btn-secondary text-sm text-red-500 hover:text-red-600"><Trash2 size={14}/>Clear all</button>}
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map(f=>(
          <button key={f} onClick={()=>setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${filter===f?'bg-primary-600 text-white shadow-glow-sm':'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}>
            {f==='all'?'All':TYPE_LABEL[f]}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        <AnimatePresence>
          {filtered.length===0?(
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="card flex flex-col items-center py-16 text-center">
              <div className="w-14 h-14 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mb-3">
                <Bell size={24} className="text-zinc-400"/>
              </div>
              <p className="text-zinc-500 font-medium">No notifications</p>
              <p className="text-zinc-400 text-sm mt-1">You're all caught up!</p>
            </motion.div>
          ):filtered.map(n=>(
            <motion.div key={n.id} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:10}} transition={{duration:0.2}}
              onClick={()=>markRead(n.id)}
              className={`card cursor-pointer flex items-start gap-4 py-4 hover:shadow-card-lg transition-all ${!n.read?'border-l-4 border-l-primary-500':''}`}>
              <span className="text-2xl shrink-0">{TYPE_ICON[n.type]}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.read?'font-semibold text-zinc-900 dark:text-white':'text-zinc-600 dark:text-zinc-400'}`}>{n.message}</p>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <span className="text-xs text-zinc-400">{n.time}</span>
                  <span className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded-md">{TYPE_LABEL[n.type]}</span>
                  {!n.read&&<span className="text-xs text-primary-600 font-semibold">Unread</span>}
                </div>
              </div>
              <button onClick={e=>{e.stopPropagation();del(n.id);}} className="text-zinc-300 hover:text-red-500 transition-colors shrink-0"><Trash2 size={14}/></button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
