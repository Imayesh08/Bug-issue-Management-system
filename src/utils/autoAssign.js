/**
 * autoAssign.js — Intelligent Bug Assignment Engine
 *
 * Scoring model (100 points total):
 *   40 pts — Expertise match  (does the dev specialise in this bug type?)
 *   30 pts — Past resolution  (has the dev resolved similar bugs before?)
 *   20 pts — Workload         (fewer open bugs = higher score)
 *   10 pts — Priority urgency (critical bugs go to most experienced dev)
 */

// ── Developer profiles ────────────────────────────────────────────────────────
// In a real app these come from the database / user profiles.
export const DEVELOPER_PROFILES = [
  {
    id:         'dev-1',
    name:       'Dave Dev',
    role:       'developer',
    avatar:     null,
    expertise:  ['frontend', 'ui', 'react', 'css', 'kanban', 'mobile', 'responsive', 'browser'],
    domains:    ['UI Components', 'Mobile / Responsive', 'Kanban Board'],
    level:      'senior',    // junior | mid | senior
    maxLoad:    8,           // max open bugs before considered overloaded
    resolvedCount: 24,
  },
  {
    id:         'dev-2',
    name:       'Alice Admin',
    role:       'admin',
    avatar:     null,
    expertise:  ['backend', 'api', 'database', 'auth', 'server', 'email', 'performance', 'security'],
    domains:    ['API Layer', 'Database', 'Authentication', 'Notifications'],
    level:      'senior',
    maxLoad:    6,
    resolvedCount: 31,
  },
  {
    id:         'dev-3',
    name:       'Sam Senior',
    role:       'developer',
    avatar:     null,
    expertise:  ['fullstack', 'api', 'ui', 'performance', 'analytics', 'charts', 'export'],
    domains:    ['Analytics', 'Performance', 'File System'],
    level:      'senior',
    maxLoad:    10,
    resolvedCount: 18,
  },
];

// ── Keyword → expertise category mapping ─────────────────────────────────────
const EXPERTISE_KEYWORDS = {
  frontend:    ['ui', 'button', 'modal', 'layout', 'style', 'css', 'display', 'render', 'component', 'visual', 'typo', 'dark mode', 'theme', 'animation', 'responsive', 'mobile', 'safari', 'ios', 'android', 'viewport', 'touch', 'drag', 'drop', 'kanban', 'chart', 'graph'],
  backend:     ['api', 'endpoint', 'server', 'backend', '500', '404', 'request', 'response', 'database', 'db', 'query', 'mongo', 'sql', 'auth', 'jwt', 'token', 'login', 'password', 'email', 'smtp', 'notification', 'timeout', 'performance', 'memory', 'cache', 'export', 'csv', 'file'],
  performance: ['slow', 'lag', 'freeze', 'timeout', 'memory', 'load', 'speed', 'cache', 'performance'],
  security:    ['auth', 'jwt', 'token', 'password', 'login', 'session', 'permission', 'access', 'unauthorized', 'breach', 'security'],
};

// ── Detect required expertise from bug text ───────────────────────────────────
export const detectRequiredExpertise = (text) => {
  const lower = text.toLowerCase();
  const scores = {};

  Object.entries(EXPERTISE_KEYWORDS).forEach(([category, keywords]) => {
    const matches = keywords.filter(k => lower.includes(k));
    if (matches.length > 0) {
      scores[category] = { count: matches.length, matched: matches.slice(0, 3) };
    }
  });

  // Primary category = highest match count
  const sorted = Object.entries(scores).sort((a, b) => b[1].count - a[1].count);
  return {
    primary:   sorted[0]?.[0] || 'general',
    all:       sorted.map(([cat]) => cat),
    matched:   sorted[0]?.[1]?.matched || [],
    scores,
  };
};

// ── Score a single developer for a given bug ──────────────────────────────────
const scoreDeveloper = (dev, bugText, bugPriority, currentBugs) => {
  const lower = bugText.toLowerCase();
  let score = 0;
  const reasons = [];

  // ── 1. Expertise match (40 pts) ───────────────────────────────────────────
  const expertiseMatches = dev.expertise.filter(skill => lower.includes(skill));
  const expertiseScore   = Math.min(40, expertiseMatches.length * 10);
  score += expertiseScore;
  if (expertiseMatches.length > 0) {
    reasons.push({
      type:  'expertise',
      label: `Expertise: ${expertiseMatches.slice(0, 2).join(', ')}`,
      score: expertiseScore,
      icon:  '🎯',
    });
  }

  // ── 2. Past resolution history (30 pts) ───────────────────────────────────
  // Count how many resolved bugs this dev has that share keywords with this bug
  const resolvedBugs = currentBugs.filter(
    b => b.assignee === dev.name && b.status === 'resolved'
  );
  const similarResolved = resolvedBugs.filter(b => {
    const bugWords = `${b.title} ${b.description || ''}`.toLowerCase();
    return dev.expertise.some(skill => bugWords.includes(skill) && lower.includes(skill));
  }).length;

  const historyScore = Math.min(30, similarResolved * 8 + (dev.resolvedCount > 20 ? 10 : 5));
  score += historyScore;
  reasons.push({
    type:  'history',
    label: `${dev.resolvedCount} bugs resolved (${similarResolved} similar)`,
    score: historyScore,
    icon:  '📊',
  });

  // ── 3. Workload (20 pts) ──────────────────────────────────────────────────
  const openBugs     = currentBugs.filter(b => b.assignee === dev.name && b.status !== 'resolved').length;
  const loadRatio    = openBugs / dev.maxLoad;
  const workloadScore = Math.max(0, Math.round(20 * (1 - loadRatio)));
  score += workloadScore;
  reasons.push({
    type:  'workload',
    label: `${openBugs}/${dev.maxLoad} open bugs`,
    score: workloadScore,
    icon:  openBugs <= dev.maxLoad * 0.5 ? '✅' : openBugs <= dev.maxLoad * 0.8 ? '⚠️' : '🔴',
  });

  // ── 4. Priority urgency (10 pts) ─────────────────────────────────────────
  // Senior devs get bonus points for critical/high bugs
  const urgencyScore =
    (bugPriority === 'critical' && dev.level === 'senior') ? 10 :
    (bugPriority === 'high'     && dev.level === 'senior') ? 7  :
    (bugPriority === 'medium')                             ? 5  : 3;
  score += urgencyScore;
  if (bugPriority === 'critical' || bugPriority === 'high') {
    reasons.push({
      type:  'urgency',
      label: `${dev.level} dev for ${bugPriority} bug`,
      score: urgencyScore,
      icon:  '⚡',
    });
  }

  // ── Availability flag ─────────────────────────────────────────────────────
  const isOverloaded = openBugs >= dev.maxLoad;

  return {
    dev,
    score:       Math.min(100, score),
    reasons,
    openBugs,
    isOverloaded,
    expertiseMatches,
  };
};

// ── Main assignment function ──────────────────────────────────────────────────
/**
 * autoAssignBug — runs the full scoring model and returns ranked candidates.
 *
 * @param {object} bugData    - { title, description, priority, tags }
 * @param {array}  allBugs    - current bugs array from BugContext
 * @param {array}  developers - optional override for developer list
 * @returns {object} { assigned, confidence, reason, allCandidates, expertise }
 */
export const autoAssignBug = (bugData, allBugs = [], developers = DEVELOPER_PROFILES) => {
  const text = `${bugData.title} ${bugData.description || ''} ${(bugData.tags || []).join(' ')}`;

  // Detect what expertise this bug needs
  const expertise = detectRequiredExpertise(text);

  // Score every developer
  const candidates = developers
    .filter(d => d.role !== 'tester')   // testers don't get assigned bugs
    .map(dev => scoreDeveloper(dev, text, bugData.priority || 'medium', allBugs))
    .sort((a, b) => b.score - a.score);

  const best = candidates[0];
  if (!best) return null;

  // Build human-readable reason string
  const topReasons = best.reasons
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  const reasonText = topReasons.length > 0
    ? topReasons.map(r => r.label).join(' · ')
    : 'Best available developer';

  // Confidence = normalised score (best possible is ~100)
  const confidence = Math.min(98, best.score);

  // Match label for UI
  const matchLabel =
    confidence >= 80 ? 'Best Match'   :
    confidence >= 60 ? 'Good Match'   :
    confidence >= 40 ? 'Fair Match'   : 'Available';

  const matchColor =
    confidence >= 80 ? 'emerald' :
    confidence >= 60 ? 'blue'    :
    confidence >= 40 ? 'amber'   : 'zinc';

  return {
    assigned:      best.dev.name,
    assignedDev:   best.dev,
    confidence,
    matchLabel,
    matchColor,
    reason:        reasonText,
    expertise:     expertise.primary,
    expertiseAll:  expertise.all,
    matchedKeywords: expertise.matched,
    allCandidates: candidates,
    isOverloaded:  best.isOverloaded,
  };
};
