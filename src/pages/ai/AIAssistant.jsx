import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Sparkles, Zap, RotateCcw, User, Lightbulb } from 'lucide-react';
import { classifySeverity, suggestFix } from '../../utils/helpers';

const STARTERS = ['How do I fix a memory leak in React?','What causes CORS errors?','How to debug a 500 error?','Best practices for async error handling?'];
const RESPONSES = {
  memory: 'Memory leaks in React occur when async operations complete after unmount. Fix: use a cleanup flag in useEffect — `let active = true` — and check before calling setState.',
  cors:   'CORS errors happen when the browser blocks cross-origin requests. Fix: add `Access-Control-Allow-Origin` headers on your server, or configure a Vite proxy in vite.config.js.',
  500:    'A 500 error means the server crashed. Check: 1) Server logs for stack trace, 2) Unhandled promise rejections, 3) Database connection, 4) Missing env variables.',
  async:  'For async error handling: wrap await calls in try/catch, use Axios interceptors for global errors, and show user-friendly messages instead of raw error objects.',
  default:'Based on common patterns, I recommend checking the component lifecycle, ensuring proper cleanup in useEffect, and validating all API responses before rendering.',
};
const getResponse = msg => {
  const l = msg.toLowerCase();
  if (l.includes('memory')||l.includes('leak')) return RESPONSES.memory;
  if (l.includes('cors')) return RESPONSES.cors;
  if (l.includes('500')||l.includes('server')) return RESPONSES[500];
  if (l.includes('async')||l.includes('error')) return RESPONSES.async;
  return RESPONSES.default;
};

function useAI(delay=1200) {
  const [loading,setLoading]=useState(false); const [result,setResult]=useState(null);
  const run = fn => { setLoading(true); setResult(null); setTimeout(()=>{ setResult(fn()); setLoading(false); },delay); };
  return { loading, result, run, reset:()=>setResult(null) };
}

export default function AIAssistant() {
  const [bugInput, setBugInput] = useState('');
  const fixAI = useAI(1400); const classAI = useAI(1000);
  const [messages, setMessages] = useState([{ id:1, role:'assistant', text:"Hi! I'm your AI bug assistant. Describe a bug or ask me anything about debugging." }]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const bottomRef = useRef(null);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth'}); },[messages,chatLoading]);

  const send = text => {
    const msg = text||chatInput.trim(); if(!msg) return;
    setMessages(p=>[...p,{id:Date.now(),role:'user',text:msg}]); setChatInput(''); setChatLoading(true);
    setTimeout(()=>{ setMessages(p=>[...p,{id:Date.now()+1,role:'assistant',text:getResponse(msg)}]); setChatLoading(false); },1400);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">AI Assistant</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Rule-based bug analysis and intelligent fix suggestions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left — tools */}
        <div className="space-y-4">
          <div className="card">
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Describe the bug</label>
            <textarea value={bugInput} onChange={e=>setBugInput(e.target.value)} rows={4}
              placeholder="e.g. Login page crashes on mobile when submitting the form..."
              className="input resize-none"/>
          </div>

          {/* Suggest Fix */}
          <div className="card space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <Sparkles size={15} className="text-white"/>
              </div>
              <div>
                <h3 className="font-semibold text-zinc-900 dark:text-white text-sm">Suggest Fix</h3>
                <p className="text-xs text-zinc-400">Keyword-based fix recommendation</p>
              </div>
            </div>
            <button onClick={()=>fixAI.run(()=>suggestFix(bugInput))} disabled={fixAI.loading||!bugInput.trim()} className="btn-primary w-full">
              {fixAI.loading?<><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Analyzing...</>:<><Sparkles size={14}/>Suggest Fix</>}
            </button>
            <AnimatePresence>
              {fixAI.result&&(
                <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                  className="p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-100 dark:border-primary-800">
                  <div className="flex items-start gap-2">
                    <Lightbulb size={14} className="text-primary-600 shrink-0 mt-0.5"/>
                    <p className="text-sm text-primary-800 dark:text-primary-200 leading-relaxed">{fixAI.result}</p>
                  </div>
                  <button onClick={fixAI.reset} className="mt-2 text-xs text-primary-600 hover:underline flex items-center gap-1"><RotateCcw size={10}/>Clear</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Classify */}
          <div className="card space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
                <Zap size={15} className="text-white"/>
              </div>
              <div>
                <h3 className="font-semibold text-zinc-900 dark:text-white text-sm">Auto Classify Severity</h3>
                <p className="text-xs text-zinc-400">crash→Critical · slow→Medium · UI→Low</p>
              </div>
            </div>
            <button onClick={()=>classAI.run(()=>classifySeverity(bugInput))} disabled={classAI.loading||!bugInput.trim()} className="btn-secondary w-full">
              {classAI.loading?<><span className="w-4 h-4 border-2 border-zinc-400/30 border-t-zinc-600 rounded-full animate-spin"/>Classifying...</>:<><Zap size={14}/>Classify Severity</>}
            </button>
            <AnimatePresence>
              {classAI.result&&(
                <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
                  className={`p-4 rounded-xl border ${classAI.result.color}`}>
                  <p className="font-bold text-sm">Severity: {classAI.result.level}</p>
                  <p className="text-sm mt-1 opacity-80">{classAI.result.reason}</p>
                  <button onClick={classAI.reset} className="mt-2 text-xs opacity-60 hover:opacity-100 flex items-center gap-1"><RotateCcw size={10}/>Clear</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right — chat */}
        <div className="card p-0 flex flex-col h-[580px] lg:h-[640px]">
          {/* Header */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-primary-500 rounded-xl flex items-center justify-center shadow-glow-sm">
              <Bot size={18} className="text-white"/>
            </div>
            <div>
              <p className="font-semibold text-sm text-zinc-900 dark:text-white">Bug AI</p>
              <p className="text-xs text-emerald-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block animate-pulse-slow"/>Online</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg=>(
              <motion.div key={msg.id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}
                className={`flex gap-2.5 ${msg.role==='user'?'flex-row-reverse':''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${msg.role==='assistant'?'bg-gradient-to-br from-primary-600 to-primary-500':'bg-zinc-200 dark:bg-zinc-700'}`}>
                  {msg.role==='assistant'?<Bot size={15} className="text-white"/>:<User size={15} className="text-zinc-600 dark:text-zinc-300"/>}
                </div>
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role==='assistant'
                    ?'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-sm'
                    :'bg-gradient-to-br from-primary-600 to-primary-500 text-white rounded-tr-sm shadow-glow-sm'
                }`}>{msg.text}</div>
              </motion.div>
            ))}
            {chatLoading&&(
              <motion.div initial={{opacity:0}} animate={{opacity:1}} className="flex gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-600 to-primary-500 flex items-center justify-center shrink-0">
                  <Bot size={15} className="text-white"/>
                </div>
                <div className="bg-zinc-100 dark:bg-zinc-800 px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
                  {[0,0.15,0.3].map((d,i)=>(
                    <motion.span key={i} animate={{y:[0,-4,0]}} transition={{repeat:Infinity,duration:0.6,delay:d}}
                      className="w-1.5 h-1.5 bg-zinc-400 rounded-full inline-block"/>
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={bottomRef}/>
          </div>

          {/* Starters */}
          {messages.length===1&&(
            <div className="px-4 pb-3 flex gap-2 flex-wrap">
              {STARTERS.map(s=>(
                <button key={s} onClick={()=>send(s)}
                  className="text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-3 py-1.5 rounded-full hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors">
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-4 py-3 border-t border-zinc-100 dark:border-zinc-800 flex gap-2">
            <input value={chatInput} onChange={e=>setChatInput(e.target.value)}
              onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&send()}
              placeholder="Ask about a bug..." className="input flex-1 py-2.5" disabled={chatLoading}/>
            <motion.button onClick={()=>send()} disabled={!chatInput.trim()||chatLoading} whileTap={{scale:0.9}}
              className="btn-primary px-3.5 disabled:opacity-50"><Send size={16}/></motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
