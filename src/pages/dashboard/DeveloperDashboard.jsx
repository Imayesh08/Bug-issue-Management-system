import { motion } from 'framer-motion';
import { Clock, CheckCircle, AlertCircle, TrendingUp, PlusCircle, Send } from 'lucide-react';
import { useState } from 'react';
import { useBugs } from '../../context/BugContext';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/ui/StatCard';
import { priorityColor, statusColor, capitalize, timeAgo } from '../../utils/helpers';
import Avatar from '../../components/ui/Avatar';
import { AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export function DeveloperDashboard() {
  const { user } = useAuth();
  const { bugs } = useBugs();
  const myBugs = bugs.filter(b=>b.assignee===user?.name||b.assignee==='Dave Dev');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">My Dashboard</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Your assigned bugs and progress</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={AlertCircle} label="Assigned"    value={myBugs.length}                                          gradient="from-primary-500 to-primary-600" delay={0} />
        <StatCard icon={Clock}       label="In Progress" value={myBugs.filter(b=>b.status==='in-progress').length}      gradient="from-amber-500 to-orange-500"    delay={0.05} />
        <StatCard icon={CheckCircle} label="Resolved"    value={myBugs.filter(b=>b.status==='resolved').length}         gradient="from-emerald-500 to-emerald-600" delay={0.1} />
        <StatCard icon={TrendingUp}  label="Critical"    value={myBugs.filter(b=>b.priority==='critical').length}       gradient="from-red-500 to-red-600"         delay={0.15} />
      </div>
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <h3 className="font-semibold text-zinc-900 dark:text-white">My Assigned Bugs</h3>
        </div>
        <div className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
          {myBugs.map(bug=>(
            <div key={bug.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-zinc-900 dark:text-white text-sm truncate">{bug.title}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{timeAgo(bug.created)}</p>
              </div>
              <span className={`badge ${priorityColor[bug.priority]}`}>{capitalize(bug.priority)}</span>
              <span className={`badge ${statusColor[bug.status]}`}>{capitalize(bug.status)}</span>
            </div>
          ))}
          {myBugs.length===0 && <p className="text-center py-10 text-zinc-400 text-sm">No bugs assigned 🎉</p>}
        </div>
      </motion.div>
    </div>
  );
}

export function TesterDashboard() {
  const { user } = useAuth();
  const { bugs, addBug } = useBugs();
  const myBugs = bugs.filter(b=>b.reporter===user?.name||b.reporter==='Tina Tester');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title:'', description:'', priority:'medium', tags:'' });
  const [errors, setErrors] = useState({});

  const validate = () => { const e={}; if(!form.title.trim()) e.title='Required'; if(!form.description.trim()) e.description='Required'; return e; };
  const handleSubmit = e => {
    e.preventDefault(); const errs=validate(); if(Object.keys(errs).length){setErrors(errs);return;}
    addBug(form, user?.name); setForm({title:'',description:'',priority:'medium',tags:''}); setShowForm(false);
  };
  const set = f => e => { setForm(p=>({...p,[f]:e.target.value})); setErrors(p=>({...p,[f]:''})); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">My Reports</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Report and track your submitted bugs</p>
        </div>
        <button onClick={()=>setShowForm(s=>!s)} className="btn-primary"><PlusCircle size={16}/>Report Bug</button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={AlertCircle} label="Submitted"  value={myBugs.length}                                        gradient="from-primary-500 to-primary-600" delay={0} />
        <StatCard icon={Clock}       label="Open"       value={myBugs.filter(b=>b.status==='open').length}           gradient="from-red-500 to-red-600"         delay={0.05} />
        <StatCard icon={CheckCircle} label="Resolved"   value={myBugs.filter(b=>b.status==='resolved').length}       gradient="from-emerald-500 to-emerald-600" delay={0.1} />
      </div>
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} className="card overflow-hidden">
            <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">Report a New Bug</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Title *</label>
                  <input value={form.title} onChange={set('title')} placeholder="Short descriptive title" className="input" />
                  {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Description *</label>
                  <textarea value={form.description} onChange={set('description')} rows={3} placeholder="Steps to reproduce..." className="input resize-none" />
                  {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Priority</label>
                  <select value={form.priority} onChange={set('priority')} className="input">
                    {['low','medium','high','critical'].map(p=><option key={p} value={p}>{capitalize(p)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Tags</label>
                  <input value={form.tags} onChange={set('tags')} placeholder="auth, ui, api" className="input" />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="btn-primary"><Send size={14}/>Submit</button>
                <button type="button" onClick={()=>setShowForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="card p-0 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
          <h3 className="font-semibold text-zinc-900 dark:text-white">My Submitted Bugs ({myBugs.length})</h3>
        </div>
        <div className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
          {myBugs.map(bug=>(
            <div key={bug.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-zinc-900 dark:text-white text-sm truncate">{bug.title}</p>
                <p className="text-xs text-zinc-400 mt-0.5">{timeAgo(bug.created)}</p>
              </div>
              <span className={`badge ${priorityColor[bug.priority]}`}>{capitalize(bug.priority)}</span>
              <span className={`badge ${statusColor[bug.status]}`}>{capitalize(bug.status)}</span>
            </div>
          ))}
          {myBugs.length===0 && <p className="text-center py-10 text-zinc-400 text-sm">No bugs submitted yet</p>}
        </div>
      </motion.div>
    </div>
  );
}


