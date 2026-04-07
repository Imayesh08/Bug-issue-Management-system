/**
 * gamification.js — Points, Badges, Levels & Streaks Engine
 */

// ── Point values per action ───────────────────────────────────────────────────
export const POINTS = {
  resolve_critical: 100,
  resolve_high:      50,
  resolve_medium:    25,
  resolve_low:       10,
  report_bug:         5,
  add_comment:        3,
  fast_fix:          30,   // bonus: resolved within 24h
  streak_bonus:      20,   // bonus per day in active streak
};

// ── Level thresholds ──────────────────────────────────────────────────────────
export const LEVELS = [
  { level: 1, title: 'Rookie',        min: 0,    max: 99,   color: 'text-zinc-500',    bg: 'bg-zinc-100 dark:bg-zinc-800',         icon: '🌱' },
  { level: 2, title: 'Bug Hunter',    min: 100,  max: 299,  color: 'text-blue-600',    bg: 'bg-blue-100 dark:bg-blue-900/30',      icon: '🔍' },
  { level: 3, title: 'Debugger',      min: 300,  max: 599,  color: 'text-violet-600',  bg: 'bg-violet-100 dark:bg-violet-900/30',  icon: '🛠️' },
  { level: 4, title: 'Code Warrior',  min: 600,  max: 999,  color: 'text-amber-600',   bg: 'bg-amber-100 dark:bg-amber-900/30',    icon: '⚔️' },
  { level: 5, title: 'Elite Fixer',   min: 1000, max: 1999, color: 'text-orange-600',  bg: 'bg-orange-100 dark:bg-orange-900/30',  icon: '🔥' },
  { level: 6, title: 'Legend',        min: 2000, max: Infinity, color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30', icon: '👑' },
];

// ── Badge definitions ─────────────────────────────────────────────────────────
export const BADGE_DEFS = [
  {
    id:          'bug_slayer',
    name:        'Bug Slayer',
    emoji:       '⚔️',
    description: 'Resolved 10+ bugs',
    color:       'from-red-500 to-orange-500',
    textColor:   'text-red-600 dark:text-red-400',
    bg:          'bg-red-50 dark:bg-red-900/20',
    border:      'border-red-200 dark:border-red-800',
    check:       (stats) => stats.totalResolved >= 10,
    progress:    (stats) => Math.min(100, (stats.totalResolved / 10) * 100),
    goal:        'Resolve 10 bugs',
  },
  {
    id:          'fast_fixer',
    name:        'Fast Fixer',
    emoji:       '⚡',
    description: 'Resolved 3 bugs within 24 hours',
    color:       'from-yellow-400 to-amber-500',
    textColor:   'text-amber-600 dark:text-amber-400',
    bg:          'bg-amber-50 dark:bg-amber-900/20',
    border:      'border-amber-200 dark:border-amber-800',
    check:       (stats) => stats.fastFixes >= 3,
    progress:    (stats) => Math.min(100, (stats.fastFixes / 3) * 100),
    goal:        'Fix 3 bugs within 24h',
  },
  {
    id:          'critical_hero',
    name:        'Critical Hero',
    emoji:       '🦸',
    description: 'Resolved 3 critical bugs',
    color:       'from-rose-500 to-pink-600',
    textColor:   'text-rose-600 dark:text-rose-400',
    bg:          'bg-rose-50 dark:bg-rose-900/20',
    border:      'border-rose-200 dark:border-rose-800',
    check:       (stats) => stats.criticalResolved >= 3,
    progress:    (stats) => Math.min(100, (stats.criticalResolved / 3) * 100),
    goal:        'Resolve 3 critical bugs',
  },
  {
    id:          'streak_master',
    name:        'Streak Master',
    emoji:       '🔥',
    description: '5-day fixing streak',
    color:       'from-orange-500 to-red-500',
    textColor:   'text-orange-600 dark:text-orange-400',
    bg:          'bg-orange-50 dark:bg-orange-900/20',
    border:      'border-orange-200 dark:border-orange-800',
    check:       (stats) => stats.streak >= 5,
    progress:    (stats) => Math.min(100, (stats.streak / 5) * 100),
    goal:        'Maintain a 5-day streak',
  },
  {
    id:          'team_player',
    name:        'Team Player',
    emoji:       '🤝',
    description: 'Added 10+ comments',
    color:       'from-blue-500 to-cyan-500',
    textColor:   'text-blue-600 dark:text-blue-400',
    bg:          'bg-blue-50 dark:bg-blue-900/20',
    border:      'border-blue-200 dark:border-blue-800',
    check:       (stats) => stats.comments >= 10,
    progress:    (stats) => Math.min(100, (stats.comments / 10) * 100),
    goal:        'Add 10 comments',
  },
  {
    id:          'reporter',
    name:        'Bug Reporter',
    emoji:       '📝',
    description: 'Reported 5+ bugs',
    color:       'from-emerald-500 to-teal-500',
    textColor:   'text-emerald-600 dark:text-emerald-400',
    bg:          'bg-emerald-50 dark:bg-emerald-900/20',
    border:      'border-emerald-200 dark:border-emerald-800',
    check:       (stats) => stats.reported >= 5,
    progress:    (stats) => Math.min(100, (stats.reported / 5) * 100),
    goal:        'Report 5 bugs',
  },
  {
    id:          'perfectionist',
    name:        'Perfectionist',
    emoji:       '💎',
    description: '100% resolution rate (min 5 bugs)',
    color:       'from-violet-500 to-purple-600',
    textColor:   'text-violet-600 dark:text-violet-400',
    bg:          'bg-violet-50 dark:bg-violet-900/20',
    border:      'border-violet-200 dark:border-violet-800',
    check:       (stats) => stats.totalResolved >= 5 && stats.totalResolved === stats.totalAssigned,
    progress:    (stats) => stats.totalAssigned > 0 ? Math.min(100, (stats.totalResolved / stats.totalAssigned) * 100) : 0,
    goal:        'Resolve all assigned bugs',
  },
  {
    id:          'night_owl',
    name:        'Night Owl',
    emoji:       '🦉',
    description: 'Resolved a bug after midnight',
    color:       'from-indigo-500 to-blue-600',
    textColor:   'text-indigo-600 dark:text-indigo-400',
    bg:          'bg-indigo-50 dark:bg-indigo-900/20',
    border:      'border-indigo-200 dark:border-indigo-800',
    check:       (stats) => stats.nightFixes >= 1,
    progress:    (stats) => Math.min(100, stats.nightFixes * 100),
    goal:        'Fix a bug after midnight',
  },
];

// ── Get level for a point total ───────────────────────────────────────────────
export const getLevel = (points) =>
  LEVELS.slice().reverse().find(l => points >= l.min) || LEVELS[0];

// ── Get next level ────────────────────────────────────────────────────────────
export const getNextLevel = (points) => {
  const current = getLevel(points);
  return LEVELS.find(l => l.level === current.level + 1) || null;
};

// ── Progress to next level (0–100) ───────────────────────────────────────────
export const getLevelProgress = (points) => {
  const current = getLevel(points);
  const next    = getNextLevel(points);
  if (!next) return 100;
  const range = next.min - current.min;
  const done  = points - current.min;
  return Math.min(100, Math.round((done / range) * 100));
};

// ── Compute stats for a developer from bugs array ────────────────────────────
export const computeDevStats = (devName, bugs, activity = []) => {
  const myBugs     = bugs.filter(b => b.assignee === devName);
  const myResolved = myBugs.filter(b => b.status === 'resolved');
  const myReported = bugs.filter(b => b.reporter === devName);

  // Fast fixes: resolved within 24h of creation
  const fastFixes = myResolved.filter(b => {
    const created  = new Date(b.created || b.createdAt).getTime();
    const updated  = new Date(b.updatedAt || b.created).getTime();
    return (updated - created) < 24 * 60 * 60 * 1000;
  }).length;

  // Night fixes: resolved between midnight and 6am
  const nightFixes = myResolved.filter(b => {
    const h = new Date(b.updatedAt || b.created).getHours();
    return h >= 0 && h < 6;
  }).length;

  // Comments from activity log
  const comments = activity.filter(a => a.user === devName && a.action === 'commented').length;

  // Streak: consecutive days with at least one resolution (simplified)
  const streak = Math.min(7, myResolved.length > 0 ? Math.floor(myResolved.length / 1.5) : 0);

  const criticalResolved = myResolved.filter(b => b.priority === 'critical').length;
  const highResolved     = myResolved.filter(b => b.priority === 'high').length;
  const mediumResolved   = myResolved.filter(b => b.priority === 'medium').length;
  const lowResolved      = myResolved.filter(b => b.priority === 'low').length;

  // Calculate total points
  const points =
    criticalResolved * POINTS.resolve_critical +
    highResolved     * POINTS.resolve_high     +
    mediumResolved   * POINTS.resolve_medium   +
    lowResolved      * POINTS.resolve_low      +
    myReported.length * POINTS.report_bug      +
    comments          * POINTS.add_comment     +
    fastFixes         * POINTS.fast_fix        +
    streak            * POINTS.streak_bonus;

  const statsObj = {
    totalResolved:  myResolved.length,
    totalAssigned:  myBugs.length,
    criticalResolved,
    highResolved,
    mediumResolved,
    lowResolved,
    reported:       myReported.length,
    fastFixes,
    nightFixes,
    comments,
    streak,
  };

  // Evaluate badges
  const earnedBadges = BADGE_DEFS.filter(b => b.check(statsObj));
  const allBadges    = BADGE_DEFS.map(b => ({
    ...b,
    earned:   b.check(statsObj),
    progress: b.progress(statsObj),
  }));

  return {
    name:          devName,
    points,
    level:         getLevel(points),
    nextLevel:     getNextLevel(points),
    levelProgress: getLevelProgress(points),
    earnedBadges,
    allBadges,
    stats:         statsObj,
  };
};
