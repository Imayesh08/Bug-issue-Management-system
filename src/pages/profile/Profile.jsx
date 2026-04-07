import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Shield, Bug, CheckCircle, Clock, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBugs } from '../../context/BugContext';
import Avatar from '../../components/ui/Avatar';
import toast from 'react-hot-toast';

const ROLE_BADGE = { admin:'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', developer:'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', tester:'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' };
const ROLE_DESC  = { admin:'Full access — manage bugs, users, and analytics.', developer:'Can view assigned bugs, update statuses, and use the Sprint Board.', tester:'Can report bugs and track submitted issues.' };

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { bugs } = useBugs();
  const [editing, setEditing] = useState(false);
  const [name,    setName]    = useState(user?.name||'');

  const reported = bugs.filter(b=>b.reporter===user?.name||b.reporter==='Tina Tester').length;
  const assigned = bugs.filter(b=>b.assignee===user?.name||b.assignee==='Dave Dev').length;
  const resolved = bugs.filter(b=>(b.assignee===user?.name||b.assignee==='Dave Dev')&&b.status==='resolved').length;

  const handleSave = () => {
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    updateUser({ name:name.trim() }); toast.success('Profile updated!'); setEditing(false);
  };

  const stats = [
    { icon:Bug,         label:'Reported', value:reported, color:'text-primary-600', bg:'bg-primary-50 dark:bg-primary-900/20' },
    { icon:Clock,       label:'Assigned', value:assigned, color:'text-amber-600',   bg:'bg-amber-50 dark:bg-amber-900/20' },
    { icon:CheckCircle, label:'Resolved', value:resolved, color:'text-emerald-600', bg:'bg-emerald-50 dark:bg-emerald-900/20' },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Profile</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Your account information and activity</p>
      </div>

      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="card">
        <div className="flex items-start gap-5">
          <Avatar name={name||user?.name} size="xl"/>
          <div className="flex-1 min-w-0">
            {editing?(
              <div className="flex items-center gap-2 mb-2">
                <input value={name} onChange={e=>setName(e.target.value)} className="input py-1.5 text-lg font-bold" autoFocus onKeyDown={e=>e.key==='Enter'&&handleSave()}/>
                <button onClick={handleSave} className="btn-primary px-3 py-1.5 text-sm"><Save size={14}/>Save</button>
                <button onClick={()=>{setEditing(false);setName(user?.name);}} className="btn-secondary px-3 py-1.5"><X size={14}/></button>
              </div>
            ):(
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-xl font-bold text-zinc-900 dark:text-white">{user?.name}</h2>
                <button onClick={()=>setEditing(true)} className="text-zinc-400 hover:text-primary-600 transition-colors"><Edit2 size={14}/></button>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-3"><Mail size={14}/><span>{user?.email}</span></div>
            <div className="flex items-center gap-2">
              <Shield size={14} className="text-zinc-400"/>
              <span className={`badge capitalize ${ROLE_BADGE[user?.role]}`}>{user?.role}</span>
            </div>
            <p className="text-xs text-zinc-400 mt-2">{ROLE_DESC[user?.role]}</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(({icon:Icon,label,value,color,bg},i)=>(
          <motion.div key={label} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
            className={`card flex flex-col items-center text-center gap-2 ${bg}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white dark:bg-zinc-900 ${color}`}><Icon size={20}/></div>
            <p className="text-2xl font-bold text-zinc-900 dark:text-white">{value}</p>
            <p className="text-xs text-zinc-500 font-medium">{label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="card space-y-1">
        <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">Account Details</h3>
        {[{l:'User ID',v:`#${user?.id}`},{l:'Email',v:user?.email},{l:'Role',v:user?.role,cap:true},{l:'Auth',v:'JWT (Bearer token)'},{l:'API',v:import.meta.env.VITE_API_URL||'http://localhost:5001/api'}].map(({l,v,cap})=>(
          <div key={l} className="flex items-center justify-between py-2.5 border-b border-zinc-50 dark:border-zinc-800 last:border-0">
            <span className="text-sm text-zinc-500">{l}</span>
            <span className={`text-sm font-medium text-zinc-900 dark:text-white font-mono text-xs ${cap?'capitalize':''}`}>{v}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
