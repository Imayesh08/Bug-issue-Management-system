import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, Bug, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const FEATURES = ['AI-powered bug classification','Real-time team collaboration','Sprint board & Kanban','Advanced analytics'];

export default function Register() {
  const { register, loading, user } = useAuth();
  const navigate = useNavigate();
  const [form,   setForm]   = useState({ name:'', email:'', password:'', confirm:'' });
  const [errors, setErrors] = useState({});
  const [showPw, setShowPw] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name='Name is required';
    if (!form.email) e.email='Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email='Invalid email';
    if (!form.password) e.password='Password is required';
    else if (form.password.length<6) e.password='Min 6 characters';
    if (form.password!==form.confirm) e.confirm='Passwords do not match';
    return e;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try { await register(form.name, form.email, form.password); navigate('/dashboard'); } catch {}
  };

  const set = f => e => { setForm(p=>({...p,[f]:e.target.value})); setErrors(p=>({...p,[f]:''})); };

  const FIELDS = [
    { key:'name',     label:'Full Name',        type:'text',                          icon:User,  placeholder:'John Doe',         auto:'name' },
    { key:'email',    label:'Email',             type:'email',                         icon:Mail,  placeholder:'you@example.com',  auto:'email' },
    { key:'password', label:'Password',          type:showPw?'text':'password',        icon:Lock,  placeholder:'Min 6 characters', auto:'new-password', toggle:true },
    { key:'confirm',  label:'Confirm Password',  type:showPw?'text':'password',        icon:Lock,  placeholder:'Repeat password',  auto:'new-password' },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-accent-600 flex-col items-center justify-center p-12">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div animate={{rotate:360}} transition={{duration:30,repeat:Infinity,ease:'linear'}}
            className="absolute -top-32 -left-32 w-96 h-96 rounded-full border border-white/10" />
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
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
          <motion.h2 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
            className="text-4xl font-bold text-white mb-4">Join thousands<br />of teams</motion.h2>
          <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
            className="text-white/70 text-lg mb-8">Start tracking bugs and shipping faster today.</motion.p>
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3}} className="space-y-3 text-left">
            {FEATURES.map(f=>(
              <div key={f} className="flex items-center gap-3 glass rounded-xl px-4 py-3">
                <CheckCircle size={16} className="text-emerald-400 shrink-0" />
                <span className="text-white/90 text-sm">{f}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-surface-50 dark:bg-surface-950">
        <motion.div initial={{opacity:0,x:30}} animate={{opacity:1,x:0}} transition={{duration:0.5}} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-primary-500 rounded-xl flex items-center justify-center">
              <Bug size={18} className="text-white" />
            </div>
            <span className="font-bold text-zinc-900 dark:text-white">BugTracker</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Create account</h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">Join your team's workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {FIELDS.map(({ key, label, type, icon:Icon, placeholder, auto, toggle }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">{label}</label>
                <div className="relative">
                  <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input type={type} value={form[key]} onChange={set(key)} placeholder={placeholder}
                    className="input pl-10 pr-10" autoComplete={auto} />
                  {toggle && (
                    <button type="button" onClick={()=>setShowPw(s=>!s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                      {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  )}
                </div>
                {errors[key] && <p className="text-red-500 text-xs mt-1">{errors[key]}</p>}
              </div>
            ))}

            <motion.button type="submit" disabled={loading} whileTap={{scale:0.98}} className="btn-primary w-full py-3 mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">Create Account <ArrowRight size={16}/></span>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-zinc-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
