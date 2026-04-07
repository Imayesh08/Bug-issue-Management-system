import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Bug, ArrowRight, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label:'Admin',     email:'admin@demo.com',  desc:'Full access' },
  { label:'Developer', email:'dev@demo.com',    desc:'Sprint board' },
  { label:'Tester',    email:'tester@demo.com', desc:'Report bugs' },
];

export default function Login() {
  const { login, loading, user } = useAuth();
  const navigate = useNavigate();
  const [form,   setForm]   = useState({ email:'', password:'' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const validate = () => {
    const e = {};
    if (!form.email) e.email='Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email='Invalid email';
    if (!form.password) e.password='Password is required';
    return e;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try { await login(form.email, form.password); navigate('/dashboard'); } catch {}
  };

  const set = f => e => { setForm(p=>({...p,[f]:e.target.value})); setErrors(p=>({...p,[f]:''})); };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-accent-600 flex-col items-center justify-center p-12">
        {/* Abstract shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div animate={{rotate:360}} transition={{duration:30,repeat:Infinity,ease:'linear'}}
            className="absolute -top-32 -left-32 w-96 h-96 rounded-full border border-white/10" />
          <motion.div animate={{rotate:-360}} transition={{duration:20,repeat:Infinity,ease:'linear'}}
            className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full border border-white/10" />
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-accent-400/20 rounded-full blur-2xl" />
        </div>

        <div className="relative z-10 text-center">
          <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:0.6}}
            className="flex items-center justify-center gap-3 mb-8">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30">
              <Bug size={28} className="text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-white">BugTracker</h1>
              <p className="text-white/60 text-sm">Issue Management</p>
            </div>
          </motion.div>

          <motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.1}}>
            <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
              Track bugs.<br />Ship faster.
            </h2>
            <p className="text-white/70 text-lg max-w-sm mx-auto">
              A modern issue management platform for high-performing engineering teams.
            </p>
          </motion.div>

          {/* Feature pills */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.2}}
            className="flex flex-wrap gap-2 justify-center mt-8">
            {['AI-Powered','Real-time','Team Collaboration','Analytics'].map(f=>(
              <span key={f} className="glass px-3 py-1.5 rounded-full text-white/90 text-xs font-medium">{f}</span>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.3}}
            className="grid grid-cols-3 gap-4 mt-10">
            {[{v:'10k+',l:'Bugs Tracked'},{v:'500+',l:'Teams'},{v:'99.9%',l:'Uptime'}].map(({v,l})=>(
              <div key={l} className="glass rounded-2xl p-4">
                <p className="text-2xl font-bold text-white">{v}</p>
                <p className="text-white/60 text-xs mt-0.5">{l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-surface-50 dark:bg-surface-950">
        <motion.div initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} transition={{duration:0.5}} className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-primary-500 rounded-xl flex items-center justify-center">
              <Bug size={18} className="text-white" />
            </div>
            <span className="font-bold text-zinc-900 dark:text-white">BugTracker</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Welcome back</h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com"
                  className="input pl-10" autoComplete="email" />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input type={showPw?'text':'password'} value={form.password} onChange={set('password')} placeholder="••••••••"
                  className="input pl-10 pr-10" autoComplete="current-password" />
                <button type="button" onClick={()=>setShowPw(s=>!s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <motion.button type="submit" disabled={loading} whileTap={{scale:0.98}} className="btn-primary w-full py-3 mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">Sign In <ArrowRight size={16}/></span>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-zinc-500 mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 hover:text-primary-700 font-semibold hover:underline">Create one</Link>
          </p>

          {/* Demo accounts */}
          <div className="mt-6 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700">
            <div className="flex items-center gap-2 mb-3">
              <Zap size={14} className="text-amber-500" />
              <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wide">Quick Demo</p>
            </div>
            <div className="space-y-1">
              {DEMO_ACCOUNTS.map(({label,email,desc})=>(
                <button key={email} onClick={()=>setForm({email,password:'password'})}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-white dark:hover:bg-zinc-700 text-sm transition-colors group">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
                    <span className="text-zinc-400 text-xs">·</span>
                    <span className="text-zinc-400 text-xs">{desc}</span>
                  </div>
                  <ArrowRight size={12} className="text-zinc-300 group-hover:text-primary-500 transition-colors" />
                </button>
              ))}
            </div>
            <p className="text-[10px] text-zinc-400 mt-2 text-center">Password: <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">password</code></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
