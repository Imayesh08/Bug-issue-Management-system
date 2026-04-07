import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dna, ChevronDown, ChevronUp, Sparkles, AlertCircle,
  Layers, GitBranch, ListChecks, History, Clock,
  CheckCircle2, Circle, Loader2, ShieldAlert,
} from 'lucide-react';
import { analyzeBugDNA, priorityColor, capitalize, timeAgo } from '../../utils/helpers';

// ── Scanning animation sequence ───────────────────────────────────────────────
const SCAN_STEPS = [
  'Parsing bug description...',
  'Detecting issue type...',
  'Scanning affected modules...',
  'Predicting root cause...',
  'Matching similar bugs...',
  'Generating fix steps...',
  'Calculating confidence score...',
  'DNA analysis complete ✓',
];

// ── Confidence meter bar ──────────────────────────────────────────────────────
function ConfidenceMeter({ value }) {
  const color =
    value >= 80 ? 'from-emerald-500 to-emerald-400' :
    value >= 60 ? 'from-amber-500 to-amber-400' :
                  'from-red-500 to-red-400';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
          Analysis Confidence
        </span>
        <span className={`text-sm font-bold ${
          value >= 80 ? 'text-emerald-600 dark:text-emerald-400' :
          value >= 60 ? 'text-amber-600 dark:text-amber-400' :
                        'text-red-600 dark:text-red-400'
        }`}>
          {value}%
        </span>
      </div>
      <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
        />
      </div>
    </div>
  );
}

// ── Scanning terminal animation ───────────────────────────────────────────────
function ScanningTerminal({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (currentStep < SCAN_STEPS.length - 1) {
      const t = setTimeout(() => setCurrentStep(s => s + 1), 280);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => { setDone(true); onComplete(); }, 400);
      return () => clearTimeout(t);
    }
  }, [currentStep, onComplete]);

  return (
    <div className="bg-zinc-950 dark:bg-black rounded-xl p-4 font-mono text-xs space-y-1.5 border border-zinc-800">
      {/* Terminal header */}
      <div className="flex items-center gap-1.5 mb-3 pb-2 border-b border-zinc-800">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
        <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        <span className="ml-2 text-zinc-500 text-[10px]">bug-dna-analyzer v2.1.0</span>
      </div>

      {SCAN_STEPS.slice(0, currentStep + 1).map((step, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.15 }}
          className="flex items-center gap-2"
        >
          {i < currentStep ? (
            <CheckCircle2 size={11} className="text-emerald-400 shrink-0" />
          ) : i === currentStep && !done ? (
            <Loader2 size={11} className="text-primary-400 shrink-0 animate-spin" />
          ) : (
            <CheckCircle2 size={11} className="text-emerald-400 shrink-0" />
          )}
          <span className={i < currentStep || done ? 'text-emerald-400' : 'text-primary-400'}>
            {step}
          </span>
        </motion.div>
      ))}

      {/* Blinking cursor */}
      {!done && (
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ repeat: Infinity, duration: 0.8 }}
          className="inline-block w-1.5 h-3 bg-primary-400 ml-1"
        />
      )}
    </div>
  );
}

// ── Section wrapper with icon ─────────────────────────────────────────────────
function DNASection({ icon: Icon, title, iconColor = 'text-primary-600 dark:text-primary-400', children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="space-y-3"
    >
      <div className="flex items-center gap-2">
        <Icon size={15} className={iconColor} />
        <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
          {title}
        </h4>
      </div>
      {children}
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function BugDNAPanel({ bug }) {
  const [isOpen,    setIsOpen]    = useState(false);
  const [scanning,  setScanning]  = useState(false);
  const [result,    setResult]    = useState(null);
  const [hasRun,    setHasRun]    = useState(false);

  const handleOpen = () => {
    setIsOpen(true);
    if (!hasRun) {
      setScanning(true);
    }
  };

  const handleScanComplete = () => {
    const dna = analyzeBugDNA(bug);
    setResult(dna);
    setScanning(false);
    setHasRun(true);
  };

  const handleReanalyze = () => {
    setResult(null);
    setScanning(true);
    setHasRun(false);
  };

  return (
    <div className="rounded-2xl border border-primary-200 dark:border-primary-800/60 overflow-hidden bg-gradient-to-br from-primary-50/50 to-violet-50/30 dark:from-primary-950/30 dark:to-violet-950/20">
      {/* ── Trigger header ── */}
      <button
        onClick={isOpen ? () => setIsOpen(false) : handleOpen}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-primary-50/80 dark:hover:bg-primary-900/20 transition-colors"
      >
        <div className="flex items-center gap-3">
          {/* Animated DNA icon */}
          <div className="relative w-9 h-9 flex items-center justify-center">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 opacity-20 dark:opacity-30" />
            <motion.div
              animate={isOpen ? { rotate: [0, 10, -10, 0] } : {}}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            >
              <Dna size={18} className="text-primary-600 dark:text-primary-400 relative z-10" />
            </motion.div>
            {/* Pulse ring when not yet run */}
            {!hasRun && (
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 rounded-xl border-2 border-primary-400"
              />
            )}
          </div>

          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">
                Bug DNA Analysis
              </span>
              {result && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full"
                >
                  {result.confidence}% confidence
                </motion.span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {result
                ? `${result.issueType.type} · ${result.affectedModules.length} module${result.affectedModules.length > 1 ? 's' : ''} affected`
                : 'AI-powered root cause & fix prediction'
              }
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!hasRun && !isOpen && (
            <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30 px-2.5 py-1 rounded-lg">
              Run Analysis
            </span>
          )}
          <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={16} className="text-zinc-400" />
          </motion.div>
        </div>
      </button>

      {/* ── Expandable body ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-5 border-t border-primary-100 dark:border-primary-800/40 pt-4">

              {/* ── Scanning terminal ── */}
              {scanning && (
                <ScanningTerminal onComplete={handleScanComplete} />
              )}

              {/* ── Results ── */}
              <AnimatePresence>
                {result && !scanning && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="space-y-5"
                  >
                    {/* Confidence + meta row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-white dark:bg-zinc-900/60 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800">
                        <ConfidenceMeter value={result.confidence} />
                      </div>
                      <div className="bg-white dark:bg-zinc-900/60 rounded-xl p-3 border border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                        <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center shrink-0">
                          <Clock size={15} className="text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-400 uppercase tracking-wide font-semibold">Est. Fix Time</p>
                          <p className="text-sm font-bold text-zinc-900 dark:text-white">{result.estimatedFixTime}</p>
                        </div>
                      </div>
                    </div>

                    {/* Issue type tag */}
                    <DNASection icon={ShieldAlert} title="Issue Classification" delay={0.05}>
                      <div className={`flex items-center gap-3 p-3 rounded-xl border ${result.issueType.bg} ${result.issueType.border}`}>
                        <div className={`w-3 h-3 rounded-full ${result.issueType.color} shrink-0`} />
                        <span className={`text-sm font-bold ${result.issueType.textColor}`}>
                          {result.issueType.type}
                        </span>
                        <span className="text-xs text-zinc-400 ml-auto">Primary classification</span>
                      </div>
                    </DNASection>

                    {/* Affected modules */}
                    <DNASection icon={Layers} title="Affected Modules" iconColor="text-blue-600 dark:text-blue-400" delay={0.1}>
                      <div className="flex flex-wrap gap-2">
                        {result.affectedModules.map((m, i) => (
                          <motion.span
                            key={m.module}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.1 + i * 0.06 }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-transparent ${m.color}`}
                          >
                            <span>{m.icon}</span>
                            {m.module}
                          </motion.span>
                        ))}
                      </div>
                    </DNASection>

                    {/* Root cause */}
                    <DNASection icon={GitBranch} title="Root Cause Prediction" iconColor="text-orange-600 dark:text-orange-400" delay={0.15}>
                      <div className="bg-white dark:bg-zinc-900/60 border border-orange-100 dark:border-orange-900/40 rounded-xl p-4">
                        <div className="flex gap-3">
                          <div className="w-1 rounded-full bg-gradient-to-b from-orange-400 to-orange-600 shrink-0" />
                          <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                            {result.rootCause}
                          </p>
                        </div>
                      </div>
                    </DNASection>

                    {/* Fix steps */}
                    <DNASection icon={ListChecks} title="Suggested Fix Steps" iconColor="text-emerald-600 dark:text-emerald-400" delay={0.2}>
                      <div className="space-y-2">
                        {result.fixSteps.map((step, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + i * 0.07 }}
                            className="flex items-start gap-3 bg-white dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800 rounded-xl px-4 py-3 group hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors"
                          >
                            <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/50 transition-colors">
                              <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">{i + 1}</span>
                            </div>
                            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{step}</p>
                          </motion.div>
                        ))}
                      </div>
                    </DNASection>

                    {/* Similar past bugs */}
                    {result.similarBugs.length > 0 && (
                      <DNASection icon={History} title="Similar Past Bugs" iconColor="text-violet-600 dark:text-violet-400" delay={0.25}>
                        <div className="space-y-2">
                          {result.similarBugs.map((b, i) => (
                            <motion.div
                              key={b.id}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.25 + i * 0.07 }}
                              className="bg-white dark:bg-zinc-900/60 border border-zinc-100 dark:border-zinc-800 rounded-xl p-3 hover:border-violet-200 dark:hover:border-violet-800 transition-colors"
                            >
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-[10px] font-mono text-zinc-400 shrink-0">{b.id}</span>
                                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">{b.title}</p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className={`badge ${priorityColor[b.priority]}`}>{capitalize(b.priority)}</span>
                                  {/* Similarity bar */}
                                  <div className="flex items-center gap-1">
                                    <div className="w-12 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                                      <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${b.similarity}%` }}
                                        transition={{ delay: 0.3 + i * 0.07, duration: 0.6 }}
                                        className="h-full bg-violet-500 rounded-full"
                                      />
                                    </div>
                                    <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400">{b.similarity}%</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <CheckCircle2 size={11} className="text-emerald-500 shrink-0" />
                                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 italic">{b.resolution}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </DNASection>
                    )}

                    {/* Footer: re-analyze + timestamp */}
                    <div className="flex items-center justify-between pt-2 border-t border-primary-100 dark:border-primary-800/40">
                      <p className="text-[10px] text-zinc-400">
                        Analyzed {timeAgo(result.analyzedAt)}
                      </p>
                      <button
                        onClick={handleReanalyze}
                        className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-semibold flex items-center gap-1"
                      >
                        <Sparkles size={11} />
                        Re-analyze
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
