import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, ChevronDown, ChevronUp, UserCheck, Zap,
  BarChart2, Clock, Star, AlertTriangle, RefreshCw,
} from 'lucide-react';
import Avatar from './Avatar';

// ── Confidence ring ───────────────────────────────────────────────────────────
function ConfidenceRing({ value, color }) {
  const radius      = 20;
  const circumference = 2 * Math.PI * radius;
  const dash        = (value / 100) * circumference;

  const strokeColor =
    color === 'emerald' ? '#10b981' :
    color === 'blue'    ? '#3b82f6' :
    color === 'amber'   ? '#f59e0b' : '#71717a';

  return (
    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
      <svg className="absolute inset-0 -rotate-90" width="56" height="56">
        {/* Track */}
        <circle cx="28" cy="28" r={radius} fill="none" stroke="currentColor"
          strokeWidth="3" className="text-zinc-100 dark:text-zinc-800" />
        {/* Progress */}
        <motion.circle cx="28" cy="28" r={radius} fill="none"
          stroke={strokeColor} strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - dash }}
          transition={{ duration: 1, delay: 0.2, ease: 'easeOut' }}
        />
      </svg>
      <span className="text-xs font-bold text-zinc-900 dark:text-white relative z-10">
        {value}%
      </span>
    </div>
  );
}

// ── Candidate row ─────────────────────────────────────────────────────────────
function CandidateRow({ candidate, rank, isSelected, onSelect }) {
  const { dev, score, reasons, openBugs, isOverloaded, expertiseMatches } = candidate;

  const barColor =
    score >= 80 ? 'bg-emerald-500' :
    score >= 60 ? 'bg-blue-500'    :
    score >= 40 ? 'bg-amber-500'   : 'bg-zinc-400';

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.06 }}
      onClick={() => !isOverloaded && onSelect(dev.name)}
      className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
        isSelected
          ? 'border-primary-300 dark:border-primary-700 bg-primary-50 dark:bg-primary-900/20'
          : isOverloaded
          ? 'border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/20 opacity-60 cursor-not-allowed'
          : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900/40'
      }`}
    >
      {/* Rank badge */}
      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
        rank === 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
      }`}>
        {rank === 0 ? '★' : rank + 1}
      </div>

      {/* Avatar */}
      <Avatar name={dev.name} size="sm" />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-semibold text-zinc-900 dark:text-white">{dev.name}</span>
          <span className="text-[10px] text-zinc-400 capitalize">{dev.level}</span>
          {isOverloaded && (
            <span className="text-[10px] bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-1.5 py-0.5 rounded-full font-semibold">
              Overloaded
            </span>
          )}
        </div>
        {/* Score bar */}
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ duration: 0.7, delay: rank * 0.06 + 0.1 }}
              className={`h-full rounded-full ${barColor}`}
            />
          </div>
          <span className="text-[10px] font-bold text-zinc-500 w-7 text-right">{score}</span>
        </div>
        {/* Top reason */}
        {reasons[0] && (
          <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
            {reasons[0].icon} {reasons[0].label}
          </p>
        )}
      </div>

      {/* Workload indicator */}
      <div className="text-right shrink-0">
        <p className="text-[10px] text-zinc-400">{openBugs} open</p>
        <div className="flex gap-0.5 mt-1 justify-end">
          {[...Array(Math.min(5, dev.maxLoad))].map((_, i) => (
            <div key={i} className={`w-1.5 h-1.5 rounded-full ${
              i < openBugs
                ? openBugs >= dev.maxLoad * 0.8 ? 'bg-red-400' : 'bg-amber-400'
                : 'bg-zinc-200 dark:bg-zinc-700'
            }`} />
          ))}
        </div>
      </div>

      {/* Selected check */}
      {isSelected && (
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center shrink-0">
          <UserCheck size={11} className="text-white" />
        </motion.div>
      )}
    </motion.div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function AssignmentPreview({ result, onAccept, onOverride, onRerun }) {
  const [showAll,   setShowAll]   = useState(false);
  const [selected,  setSelected]  = useState(result?.assigned || null);
  const [accepted,  setAccepted]  = useState(false);

  if (!result) return null;

  const { assigned, confidence, matchLabel, matchColor, reason,
          expertise, matchedKeywords, allCandidates, isOverloaded } = result;

  const colorMap = {
    emerald: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', text: 'text-emerald-700 dark:text-emerald-400', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    blue:    { bg: 'bg-blue-50 dark:bg-blue-900/20',       border: 'border-blue-200 dark:border-blue-800',       text: 'text-blue-700 dark:text-blue-400',       badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    amber:   { bg: 'bg-amber-50 dark:bg-amber-900/20',     border: 'border-amber-200 dark:border-amber-800',     text: 'text-amber-700 dark:text-amber-400',     badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    zinc:    { bg: 'bg-zinc-50 dark:bg-zinc-800/50',       border: 'border-zinc-200 dark:border-zinc-700',       text: 'text-zinc-700 dark:text-zinc-400',       badge: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' },
  };
  const c = colorMap[matchColor] || colorMap.zinc;

  const handleAccept = () => {
    setAccepted(true);
    onAccept(selected || assigned);
  };

  const handleSelect = (name) => {
    setSelected(name);
    setAccepted(false);
    onOverride?.(name);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.25 }}
      className={`rounded-2xl border ${c.border} ${c.bg} overflow-hidden`}
    >
      {/* ── Header ── */}
      <div className="px-4 py-3 flex items-center gap-3">
        {/* Bot icon */}
        <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-violet-600 rounded-xl flex items-center justify-center shrink-0 shadow-glow-sm">
          <Bot size={15} className="text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-zinc-900 dark:text-white">
              Auto-assigned to
            </span>
            <span className={`text-xs font-bold ${c.text}`}>
              {selected || assigned}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.badge}`}>
              {matchLabel}
            </span>
            {isOverloaded && (
              <span className="text-[10px] bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                <AlertTriangle size={9} /> High load
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
            {reason}
          </p>
        </div>

        {/* Confidence ring */}
        <ConfidenceRing value={confidence} color={matchColor} />
      </div>

      {/* ── Keyword tags ── */}
      {matchedKeywords.length > 0 && (
        <div className="px-4 pb-3 flex items-center gap-2 flex-wrap">
          <span className="text-[10px] text-zinc-400 font-medium">Matched:</span>
          {matchedKeywords.map(kw => (
            <span key={kw} className="text-[10px] bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-full font-medium capitalize">
              {kw}
            </span>
          ))}
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.badge} capitalize`}>
            {expertise} domain
          </span>
        </div>
      )}

      {/* ── Candidate list toggle ── */}
      <div className="border-t border-zinc-100 dark:border-zinc-800">
        <button
          onClick={() => setShowAll(s => !s)}
          className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/50 dark:hover:bg-zinc-800/30 transition-colors"
        >
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
            <BarChart2 size={12} />
            {allCandidates.length} candidates ranked
          </span>
          <motion.div animate={{ rotate: showAll ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={14} className="text-zinc-400" />
          </motion.div>
        </button>

        <AnimatePresence>
          {showAll && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-3 space-y-2">
                <p className="text-[10px] text-zinc-400 mb-2">
                  Click a developer to override the assignment
                </p>
                {allCandidates.map((candidate, i) => (
                  <CandidateRow
                    key={candidate.dev.id}
                    candidate={candidate}
                    rank={i}
                    isSelected={(selected || assigned) === candidate.dev.name}
                    onSelect={handleSelect}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Action buttons ── */}
      <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-3 flex items-center gap-2">
        {accepted ? (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <UserCheck size={14} />
            Assigned to {selected || assigned}
          </motion.div>
        ) : (
          <>
            <button onClick={handleAccept}
              className="btn-primary text-xs py-1.5 px-4 flex items-center gap-1.5">
              <UserCheck size={13} />
              Accept Assignment
            </button>
            <button onClick={onRerun}
              className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1.5 text-zinc-500">
              <RefreshCw size={12} />
              Re-run
            </button>
          </>
        )}
        <span className="ml-auto text-[10px] text-zinc-400">
          Powered by AI Assignment Engine
        </span>
      </div>
    </motion.div>
  );
}
