import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, Star, Zap, TrendingUp, Award,
  ChevronDown, ChevronUp, Flame, Target,
  Crown, Medal, Shield,
} from 'lucide-react';
import { useGamification } from '../../context/GamificationContext';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/ui/Avatar';
import { BADGE_DEFS } from '../../utils/gamification';

// ── Confetti particle ─────────────────────────────────────────────────────────
function Confetti() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x:  Math.random() * 100,
    delay: Math.random() * 1.5,
    color: ['#8b5cf6','#f59e0b','#10b981','#ef4444','#3b82f6'][i % 5],
    size: 4 + Math.random() * 6,
  }));
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map(p => (
        <motion.div key={p.id}
          initial={{ y: -20, x: `${p.x}%`, opacity: 1, rotate: 0 }}
          animate={{ y: '110%', opacity: [1, 1, 0], rotate: 360 * (Math.random() > 0.5 ? 1 : -1) }}
          transition={{ duration: 2.5 + Math.random(), delay: p.delay, ease: 'easeIn' }}
          style={{ position: 'absolute', top: 0, width: p.size, height: p.size, borderRadius: 2, background: p.color }}
        />
      ))}
    </div>
  );
}

// ── Rank medal ────────────────────────────────────────────────────────────────
function RankMedal({ rank }) {
  if (rank === 1) return (
    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg shrink-0">
      <Crown size={16} className="text-white" />
    </div>
  );
  if (rank === 2) return (
    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-zinc-300 to-zinc-400 flex items-center justify-center shadow shrink-0">
      <Medal size={16} className="text-white" />
    </div>
  );
  if (rank === 3) return (
    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-600 to-orange-700 flex items-center justify-center shadow shrink-0">
      <Medal size={16} className="text-white" />
    </div>
  );
  return (
    <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
      <span className="text-sm font-bold text-zinc-500 dark:text-zinc-400">#{rank}</span>
    </div>
  );
}

// ── Badge pill ────────────────────────────────────────────────────────────────
function BadgePill({ badge, earned, size = 'sm' }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      title={`${badge.name}: ${badge.description}`}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold transition-all ${
        earned
          ? `${badge.bg} ${badge.border} ${badge.textColor}`
          : 'bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700 text-zinc-400 dark:text-zinc-600 opacity-50'
      }`}
    >
      <span className={earned ? '' : 'grayscale'}>{badge.emoji}</span>
      {size === 'lg' && <span>{badge.name}</span>}
    </motion.div>
  );
}

// ── Level badge ───────────────────────────────────────────────────────────────
function LevelBadge({ level }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${level.bg} ${level.color}`}>
      <span>{level.icon}</span>
      {level.title}
    </span>
  );
}

// ── Leaderboard row ───────────────────────────────────────────────────────────
function LeaderboardRow({ dev, isCurrentUser, maxPoints, delay }) {
  const [expanded, setExpanded] = useState(false);
  const barWidth = maxPoints > 0 ? (dev.points / maxPoints) * 100 : 0;

  const rankColors = {
    1: 'border-yellow-200 dark:border-yellow-800/50 bg-gradient-to-r from-yellow-50/80 to-amber-50/40 dark:from-yellow-900/10 dark:to-amber-900/5',
    2: 'border-zinc-200 dark:border-zinc-700 bg-gradient-to-r from-zinc-50/80 to-white dark:from-zinc-800/30 dark:to-zinc-900/10',
    3: 'border-orange-200 dark:border-orange-800/50 bg-gradient-to-r from-orange-50/80 to-amber-50/40 dark:from-orange-900/10 dark:to-amber-900/5',
  };
  const rowBg = rankColors[dev.rank] || 'border-zinc-100 dark:border-zinc-800 bg-white dark:bg-surface-900';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={`rounded-2xl border overflow-hidden ${rowBg} ${isCurrentUser ? 'ring-2 ring-primary-400 dark:ring-primary-600' : ''}`}
    >
      {/* Main row */}
      <div
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <RankMedal rank={dev.rank} />

        <Avatar name={dev.name} size="md" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-bold text-zinc-900 dark:text-white text-sm">{dev.name}</span>
            {isCurrentUser && (
              <span className="text-[10px] bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-1.5 py-0.5 rounded-full font-semibold">You</span>
            )}
            <LevelBadge level={dev.level} />
            {dev.stats.streak > 0 && (
              <span className="text-[10px] bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 px-1.5 py-0.5 rounded-full font-semibold flex items-center gap-0.5">
                <Flame size={9} />{dev.stats.streak}d
              </span>
            )}
          </div>

          {/* Points bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${barWidth}%` }}
                transition={{ duration: 1, delay: delay + 0.2, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  dev.rank === 1 ? 'bg-gradient-to-r from-yellow-400 to-amber-500' :
                  dev.rank === 2 ? 'bg-gradient-to-r from-zinc-400 to-zinc-500' :
                  dev.rank === 3 ? 'bg-gradient-to-r from-orange-400 to-amber-600' :
                  'bg-gradient-to-r from-primary-500 to-violet-500'
                }`}
              />
            </div>
            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 w-16 text-right shrink-0">
              {dev.points.toLocaleString()} pts
            </span>
          </div>

          {/* Earned badges row */}
          {dev.earnedBadges.length > 0 && (
            <div className="flex gap-1 mt-1.5 flex-wrap">
              {dev.earnedBadges.map(b => (
                <BadgePill key={b.id} badge={b} earned size="sm" />
              ))}
            </div>
          )}
        </div>

        <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={16} className="text-zinc-400 shrink-0" />
        </motion.div>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-zinc-100 dark:border-zinc-800"
          >
            <div className="p-4 space-y-4">
              {/* Stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Resolved',  value: dev.stats.totalResolved,  icon: '✅', color: 'text-emerald-600' },
                  { label: 'Critical',  value: dev.stats.criticalResolved,icon: '🔴', color: 'text-red-600' },
                  { label: 'Fast Fixes',value: dev.stats.fastFixes,       icon: '⚡', color: 'text-amber-600' },
                  { label: 'Comments',  value: dev.stats.comments,        icon: '💬', color: 'text-blue-600' },
                ].map(({ label, value, icon, color }) => (
                  <div key={label} className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-3 text-center">
                    <p className="text-lg">{icon}</p>
                    <p className={`text-xl font-bold ${color}`}>{value}</p>
                    <p className="text-[10px] text-zinc-400 font-medium mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Level progress */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Level Progress</span>
                    <LevelBadge level={dev.level} />
                  </div>
                  {dev.nextLevel && (
                    <span className="text-xs text-zinc-400">
                      {dev.nextLevel.min - dev.points} pts to {dev.nextLevel.icon} {dev.nextLevel.title}
                    </span>
                  )}
                </div>
                <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${dev.levelProgress}%` }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-violet-500"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-zinc-400 mt-1">
                  <span>{dev.level.min} pts</span>
                  <span>{dev.levelProgress}%</span>
                  <span>{dev.nextLevel ? `${dev.nextLevel.min} pts` : 'MAX'}</span>
                </div>
              </div>

              {/* All badges */}
              <div>
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">Badges</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {dev.allBadges.map(badge => (
                    <div key={badge.id}
                      className={`rounded-xl border p-2.5 text-center transition-all ${
                        badge.earned
                          ? `${badge.bg} ${badge.border}`
                          : 'bg-zinc-50 dark:bg-zinc-800/30 border-zinc-100 dark:border-zinc-800 opacity-50'
                      }`}
                    >
                      <p className="text-2xl mb-1">{badge.emoji}</p>
                      <p className={`text-[11px] font-bold ${badge.earned ? badge.textColor : 'text-zinc-400'}`}>
                        {badge.name}
                      </p>
                      {!badge.earned && (
                        <>
                          <div className="h-1 bg-zinc-200 dark:bg-zinc-700 rounded-full mt-1.5 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${badge.progress}%` }}
                              transition={{ duration: 0.6 }}
                              className="h-full bg-zinc-400 dark:bg-zinc-500 rounded-full"
                            />
                          </div>
                          <p className="text-[9px] text-zinc-400 mt-0.5">{Math.round(badge.progress)}%</p>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Point breakdown */}
              <div>
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-2">Point Breakdown</p>
                <div className="space-y-1.5">
                  {[
                    { label: 'Critical bugs resolved', pts: dev.stats.criticalResolved * 100, count: dev.stats.criticalResolved },
                    { label: 'High bugs resolved',     pts: dev.stats.highResolved * 50,      count: dev.stats.highResolved },
                    { label: 'Medium bugs resolved',   pts: dev.stats.mediumResolved * 25,    count: dev.stats.mediumResolved },
                    { label: 'Low bugs resolved',      pts: dev.stats.lowResolved * 10,       count: dev.stats.lowResolved },
                    { label: 'Fast fix bonuses',       pts: dev.stats.fastFixes * 30,         count: dev.stats.fastFixes },
                    { label: 'Bugs reported',          pts: dev.stats.reported * 5,           count: dev.stats.reported },
                    { label: 'Comments added',         pts: dev.stats.comments * 3,           count: dev.stats.comments },
                  ].filter(r => r.pts > 0).map(({ label, pts, count }) => (
                    <div key={label} className="flex items-center justify-between text-xs">
                      <span className="text-zinc-500 dark:text-zinc-400">{label} ×{count}</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">+{pts} pts</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Badge showcase grid ───────────────────────────────────────────────────────
function BadgeShowcase() {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <Award size={16} className="text-amber-500" />
        <h3 className="font-semibold text-zinc-900 dark:text-white">Badge Collection</h3>
        <span className="text-xs text-zinc-400 ml-auto">{BADGE_DEFS.length} total</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {BADGE_DEFS.map((badge, i) => (
          <motion.div
            key={badge.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.04, y: -2 }}
            className={`rounded-2xl border p-4 text-center cursor-default ${badge.bg} ${badge.border}`}
          >
            <div className="text-3xl mb-2">{badge.emoji}</div>
            <p className={`text-xs font-bold ${badge.textColor}`}>{badge.name}</p>
            <p className="text-[10px] text-zinc-400 mt-1 leading-snug">{badge.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Leaderboard() {
  const { leaderboard, topDev } = useGamification();
  const { user } = useAuth();
  const [tab, setTab] = useState('leaderboard');
  const maxPoints = leaderboard[0]?.points || 1;
  const myDev = leaderboard.find(d => d.name === user?.name);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
            <Trophy size={24} className="text-amber-500" />
            Leaderboard
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">Earn points by fixing bugs and collaborating</p>
        </div>
        {myDev && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-2xl px-4 py-3">
            <Avatar name={myDev.name} size="sm" />
            <div>
              <p className="text-xs text-zinc-500">Your rank</p>
              <p className="text-lg font-bold text-primary-600 dark:text-primary-400">#{myDev.rank}</p>
            </div>
            <div className="border-l border-primary-200 dark:border-primary-700 pl-3">
              <p className="text-xs text-zinc-500">Points</p>
              <p className="text-lg font-bold text-zinc-900 dark:text-white">{myDev.points.toLocaleString()}</p>
            </div>
            <div className="border-l border-primary-200 dark:border-primary-700 pl-3">
              <LevelBadge level={myDev.level} />
            </div>
          </motion.div>
        )}
      </div>

      {/* Top 3 podium */}
      <div className="grid grid-cols-3 gap-3">
        {[leaderboard[1], leaderboard[0], leaderboard[2]].map((dev, i) => {
          if (!dev) return <div key={i} />;
          const podiumRank = [2, 1, 3][i];
          const heights   = ['h-24', 'h-32', 'h-20'];
          const isFirst   = podiumRank === 1;
          return (
            <motion.div key={dev.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 + 0.2 }}
              className="relative flex flex-col items-center"
            >
              {isFirst && <Confetti />}
              {isFirst && (
                <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2 }}
                  className="text-3xl mb-1">👑</motion.div>
              )}
              <Avatar name={dev.name} size={isFirst ? 'lg' : 'md'} className="mb-2 ring-4 ring-white dark:ring-zinc-900" />
              <p className="text-xs font-bold text-zinc-900 dark:text-white text-center">{dev.name}</p>
              <p className="text-[10px] text-zinc-400">{dev.points.toLocaleString()} pts</p>
              <div className="flex gap-0.5 mt-1">
                {dev.earnedBadges.slice(0, 3).map(b => (
                  <span key={b.id} title={b.name}>{b.emoji}</span>
                ))}
              </div>
              {/* Podium block */}
              <div className={`w-full mt-3 ${heights[i]} rounded-t-xl flex items-center justify-center font-bold text-white text-xl ${
                podiumRank === 1 ? 'bg-gradient-to-b from-yellow-400 to-amber-500' :
                podiumRank === 2 ? 'bg-gradient-to-b from-zinc-300 to-zinc-400' :
                                   'bg-gradient-to-b from-orange-400 to-amber-600'
              }`}>
                #{podiumRank}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl p-1 w-fit">
        {[
          { id: 'leaderboard', label: 'Rankings',  icon: Trophy },
          { id: 'badges',      label: 'Badges',    icon: Award },
          { id: 'points',      label: 'How to Earn', icon: Star },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              tab === id
                ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
            }`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        {tab === 'leaderboard' && (
          <motion.div key="lb" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="space-y-3">
            {leaderboard.map((dev, i) => (
              <LeaderboardRow
                key={dev.name}
                dev={dev}
                isCurrentUser={dev.name === user?.name}
                maxPoints={maxPoints}
                delay={i * 0.06}
              />
            ))}
          </motion.div>
        )}

        {tab === 'badges' && (
          <motion.div key="badges" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <BadgeShowcase />
          </motion.div>
        )}

        {tab === 'points' && (
          <motion.div key="pts" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="card space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-amber-500" />
              <h3 className="font-semibold text-zinc-900 dark:text-white">How to Earn Points</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { action: 'Resolve a Critical bug', pts: 100, emoji: '🔴', color: 'text-red-600',     bg: 'bg-red-50 dark:bg-red-900/20' },
                { action: 'Resolve a High bug',     pts: 50,  emoji: '🟠', color: 'text-orange-600',  bg: 'bg-orange-50 dark:bg-orange-900/20' },
                { action: 'Resolve a Medium bug',   pts: 25,  emoji: '🟡', color: 'text-amber-600',   bg: 'bg-amber-50 dark:bg-amber-900/20' },
                { action: 'Resolve a Low bug',      pts: 10,  emoji: '🟢', color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
                { action: 'Fast Fix (within 24h)',  pts: 30,  emoji: '⚡', color: 'text-yellow-600',  bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
                { action: 'Report a bug',           pts: 5,   emoji: '📝', color: 'text-blue-600',    bg: 'bg-blue-50 dark:bg-blue-900/20' },
                { action: 'Add a comment',          pts: 3,   emoji: '💬', color: 'text-violet-600',  bg: 'bg-violet-50 dark:bg-violet-900/20' },
                { action: 'Daily streak bonus',     pts: 20,  emoji: '🔥', color: 'text-orange-600',  bg: 'bg-orange-50 dark:bg-orange-900/20' },
              ].map(({ action, pts, emoji, color, bg }) => (
                <div key={action} className={`flex items-center justify-between p-3 rounded-xl ${bg}`}>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{emoji}</span>
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{action}</span>
                  </div>
                  <span className={`text-sm font-bold ${color}`}>+{pts}</span>
                </div>
              ))}
            </div>

            {/* Level table */}
            <div className="mt-4">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">Level Thresholds</p>
              <div className="space-y-2">
                {[
                  { level: '🌱 Rookie',       range: '0 – 99 pts' },
                  { level: '🔍 Bug Hunter',   range: '100 – 299 pts' },
                  { level: '🛠️ Debugger',     range: '300 – 599 pts' },
                  { level: '⚔️ Code Warrior', range: '600 – 999 pts' },
                  { level: '🔥 Elite Fixer',  range: '1,000 – 1,999 pts' },
                  { level: '👑 Legend',        range: '2,000+ pts' },
                ].map(({ level, range }) => (
                  <div key={level} className="flex items-center justify-between text-sm py-1.5 border-b border-zinc-50 dark:border-zinc-800 last:border-0">
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">{level}</span>
                    <span className="text-zinc-400 text-xs">{range}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
