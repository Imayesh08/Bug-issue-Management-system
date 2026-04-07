import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

// ── Colors ────────────────────────────────────────────────────────────────────
export const priorityColor = {
  critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  high:     'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  medium:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  low:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};
export const statusColor = {
  open:          'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  'in-progress': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  resolved:      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  closed:        'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
};
export const priorityDot = {
  critical: 'bg-red-500', high: 'bg-orange-500', medium: 'bg-amber-500', low: 'bg-emerald-500',
};

// ── String ────────────────────────────────────────────────────────────────────
export const capitalize = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
export const formatDate = (d) => dayjs(d).format('MMM D, YYYY');
export const timeAgo    = (d) => dayjs(d).fromNow();

// ── Avatar ────────────────────────────────────────────────────────────────────
const AVATAR_COLORS = ['bg-violet-500','bg-blue-500','bg-emerald-500','bg-orange-500','bg-pink-500','bg-teal-500','bg-indigo-500','bg-rose-500'];
export const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
export const getInitials    = (name = '') => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);

// ── AI helpers ────────────────────────────────────────────────────────────────
const SEVERITY_RULES = [
  { keywords:['crash','fatal','data loss','security','breach','down'], level:'Critical', color:'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',    reason:'Critical system failure or data risk detected.' },
  { keywords:['error','exception','fail','not working','cannot'],      level:'High',     color:'text-orange-600 bg-orange-50 dark:bg-orange-900/20 border-orange-200',             reason:'Core feature broken — functional failure.' },
  { keywords:['slow','delay','timeout','performance','lag','freeze'],  level:'Medium',   color:'text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200',                 reason:'Performance degradation detected.' },
  { keywords:['ui','layout','style','display','visual','typo'],        level:'Low',      color:'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200',         reason:'Cosmetic issue with no functional impact.' },
];
export const classifySeverity = (text) => {
  const lower = text.toLowerCase();
  for (const rule of SEVERITY_RULES) if (rule.keywords.some(k => lower.includes(k))) return rule;
  return { level:'Medium', color:'text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200', reason:'No specific keywords matched — defaulting to Medium.' };
};
const FIX_MAP = [
  { keywords:['crash','fatal'],       fix:'Add a global error boundary. Check for null/undefined before rendering and review the browser console stack trace.' },
  { keywords:['login','auth','jwt'],  fix:'Verify JWT expiry and refresh logic. Ensure Authorization header is sent correctly with each request.' },
  { keywords:['slow','performance'],  fix:'Profile with React DevTools. Use useMemo/useCallback, virtualized lists, and lazy loading for heavy components.' },
  { keywords:['api','timeout'],       fix:'Increase Axios timeout. Add retry logic with exponential backoff. Check server response times and DB query performance.' },
  { keywords:['ui','layout','css'],   fix:'Inspect with DevTools. Check for conflicting CSS, missing responsive breakpoints, or z-index stacking issues.' },
  { keywords:['mobile','responsive'], fix:'Add Tailwind responsive prefixes (sm:, md:, lg:). Test with Chrome DevTools device emulator.' },
];
export const suggestFix = (text) => {
  const lower = text.toLowerCase();
  for (const { keywords, fix } of FIX_MAP) if (keywords.some(k => lower.includes(k))) return fix;
  return 'Check the browser console for errors. Add try/catch around async operations and validate all API responses.';
};

// ── Bug DNA Analysis Engine ──────────────────────────────────────────────────

// Module detection rules — maps keywords to affected system modules
const MODULE_RULES = [
  { keywords: ['login','logout','auth','jwt','token','password','session','register','signup'],  module: 'Authentication',  icon: '🔐', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  { keywords: ['api','endpoint','request','response','fetch','axios','http','rest','graphql'],   module: 'API Layer',        icon: '🌐', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  { keywords: ['database','db','query','mongo','sql','record','save','insert','delete','find'],  module: 'Database',         icon: '🗄️', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
  { keywords: ['ui','button','modal','layout','style','css','display','render','component'],     module: 'UI Components',    icon: '🎨', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  { keywords: ['slow','timeout','performance','memory','lag','freeze','load','speed','cache'],   module: 'Performance',      icon: '⚡', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  { keywords: ['mobile','responsive','screen','viewport','touch','ios','android','safari'],      module: 'Mobile / Responsive', icon: '📱', color: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400' },
  { keywords: ['notification','email','alert','bell','message','push','smtp'],                   module: 'Notifications',    icon: '🔔', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  { keywords: ['chart','graph','analytics','dashboard','report','metric','stat'],                module: 'Analytics',        icon: '📊', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' },
  { keywords: ['drag','drop','kanban','board','card','column','sort','reorder'],                 module: 'Kanban Board',     icon: '📋', color: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' },
  { keywords: ['export','csv','download','file','upload','import','attachment'],                 module: 'File System',      icon: '📁', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
];

// Issue type classification — the DNA "type tag"
const TYPE_RULES = [
  { keywords: ['crash','fatal','exception','undefined','null','error','throw','uncaught'],  type: 'Runtime Error',      color: 'bg-red-500',     textColor: 'text-red-600 dark:text-red-400',     bg: 'bg-red-50 dark:bg-red-900/20',     border: 'border-red-200 dark:border-red-800' },
  { keywords: ['slow','timeout','lag','freeze','memory','performance','load time'],         type: 'Performance Issue',  color: 'bg-amber-500',   textColor: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800' },
  { keywords: ['api','endpoint','server','backend','500','404','request','response'],       type: 'Backend Failure',    color: 'bg-orange-500',  textColor: 'text-orange-600 dark:text-orange-400',bg: 'bg-orange-50 dark:bg-orange-900/20',border: 'border-orange-200 dark:border-orange-800' },
  { keywords: ['ui','button','layout','style','display','visual','css','render','modal'],   type: 'UI Issue',           color: 'bg-purple-500',  textColor: 'text-purple-600 dark:text-purple-400',bg: 'bg-purple-50 dark:bg-purple-900/20',border: 'border-purple-200 dark:border-purple-800' },
  { keywords: ['login','auth','token','permission','access','unauthorized','forbidden'],    type: 'Auth / Security',    color: 'bg-rose-500',    textColor: 'text-rose-600 dark:text-rose-400',   bg: 'bg-rose-50 dark:bg-rose-900/20',   border: 'border-rose-200 dark:border-rose-800' },
  { keywords: ['mobile','responsive','touch','ios','android','safari','viewport'],          type: 'Compatibility Issue',color: 'bg-teal-500',    textColor: 'text-teal-600 dark:text-teal-400',   bg: 'bg-teal-50 dark:bg-teal-900/20',   border: 'border-teal-200 dark:border-teal-800' },
  { keywords: ['data','database','save','load','sync','missing','lost','corrupt'],          type: 'Data Integrity',     color: 'bg-blue-500',    textColor: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-50 dark:bg-blue-900/20',   border: 'border-blue-200 dark:border-blue-800' },
];

// Root cause prediction rules
const ROOT_CAUSE_RULES = [
  { keywords: ['crash','undefined','null','cannot read'],    cause: 'Null reference or undefined variable accessed before initialization. Component likely renders before async data resolves.' },
  { keywords: ['login','auth','token','session'],            cause: 'JWT token may be expired, malformed, or missing from request headers. Session storage could be cleared unexpectedly.' },
  { keywords: ['slow','timeout','performance','lag'],        cause: 'Unoptimized database query or missing pagination. Large dataset loaded into memory without virtualization or lazy loading.' },
  { keywords: ['api','500','server','backend','endpoint'],   cause: 'Unhandled exception on the server side. Missing try/catch in async route handler or database connection failure.' },
  { keywords: ['ui','layout','style','display','render'],    cause: 'CSS specificity conflict or missing responsive breakpoint. Component re-renders excessively due to unstable reference in dependency array.' },
  { keywords: ['mobile','safari','ios','touch'],             cause: 'Browser-specific CSS or JavaScript API not supported on WebKit. Touch event handling differs from desktop pointer events.' },
  { keywords: ['email','notification','smtp','send'],        cause: 'Email service credentials misconfigured or rate limit exceeded. Async job queue may have failed silently without error logging.' },
  { keywords: ['drag','drop','kanban','firefox'],            cause: 'HTML5 Drag and Drop API behaves inconsistently across browsers. Event propagation may be stopped prematurely.' },
  { keywords: ['export','csv','download','file'],            cause: 'Blob URL not created correctly or revoked too early. MIME type mismatch preventing browser from triggering download.' },
  { keywords: ['chart','graph','render','canvas'],           cause: 'Chart library attempting to render before container has non-zero dimensions. ResizeObserver may not be attached.' },
];

// Fix steps — ordered action items per bug type
const FIX_STEPS_RULES = [
  {
    keywords: ['crash','undefined','null'],
    steps: [
      'Add optional chaining (?.) before accessing nested object properties',
      'Wrap the component in an ErrorBoundary to catch render-time exceptions',
      'Add a loading state guard — render null or skeleton until async data resolves',
      'Check browser console for the exact stack trace line number',
    ],
  },
  {
    keywords: ['login','auth','token','jwt'],
    steps: [
      'Verify the JWT secret matches between token generation and verification',
      'Check token expiry — decode the token and inspect the exp field',
      'Ensure Authorization: Bearer <token> header is attached to every protected request',
      'Clear localStorage and re-login to rule out a stale/corrupted token',
    ],
  },
  {
    keywords: ['slow','timeout','performance','lag'],
    steps: [
      'Add pagination or cursor-based loading — never fetch all records at once',
      'Profile with React DevTools Profiler to find expensive re-renders',
      'Add database indexes on frequently queried fields (status, priority, createdAt)',
      'Implement debouncing on search inputs and memoize filtered lists with useMemo',
    ],
  },
  {
    keywords: ['api','500','server','backend'],
    steps: [
      'Check server logs for the full stack trace of the 500 error',
      'Wrap all async route handlers in try/catch and call next(err)',
      'Verify database connection string and credentials in .env file',
      'Test the endpoint directly with curl or Postman to isolate the issue',
    ],
  },
  {
    keywords: ['ui','layout','style','button','modal'],
    steps: [
      'Inspect the element in DevTools and check for conflicting CSS rules',
      'Verify Tailwind purge config includes all component file paths',
      'Check z-index stacking context — modals need z-index higher than overlays',
      'Test across Chrome, Firefox, and Safari to identify browser-specific issues',
    ],
  },
  {
    keywords: ['mobile','safari','ios','responsive'],
    steps: [
      'Test with Chrome DevTools device emulator at 375px and 390px widths',
      'Add sm: and md: Tailwind prefixes to all layout-critical classes',
      'Check for -webkit- prefixed CSS properties required by Safari',
      'Verify viewport meta tag: <meta name="viewport" content="width=device-width, initial-scale=1">',
    ],
  },
  {
    keywords: ['email','notification','smtp'],
    steps: [
      'Verify SMTP credentials and host/port configuration in environment variables',
      'Check email service provider dashboard for bounce or delivery failure logs',
      'Add error logging inside the email sending function — catch and log all exceptions',
      'Test with a simple nodemailer script outside the application to isolate the issue',
    ],
  },
];

// Similar bugs database — matched by keyword overlap
const SIMILAR_BUGS_DB = [
  { id: 'SIM-001', title: 'Login page crashes on mobile Safari',     priority: 'critical', status: 'resolved', similarity: 94, resolution: 'Fixed null check on user object before redirect' },
  { id: 'SIM-002', title: 'Dashboard charts not rendering on load',  priority: 'high',     status: 'resolved', similarity: 87, resolution: 'Added container dimension check before chart init' },
  { id: 'SIM-003', title: 'API timeout on large dataset queries',    priority: 'high',     status: 'resolved', similarity: 82, resolution: 'Added pagination and MongoDB index on createdAt' },
  { id: 'SIM-004', title: 'Password reset email delivery failure',   priority: 'critical', status: 'resolved', similarity: 91, resolution: 'Fixed SMTP port configuration in production env' },
  { id: 'SIM-005', title: 'Kanban drag-drop broken in Firefox 118',  priority: 'medium',   status: 'resolved', similarity: 78, resolution: 'Replaced HTML5 DnD with @hello-pangea/dnd library' },
  { id: 'SIM-006', title: 'Dark mode CSS flicker on page reload',    priority: 'low',      status: 'resolved', similarity: 85, resolution: 'Applied dark class synchronously in <head> script' },
  { id: 'SIM-007', title: 'Export CSV generates empty file',         priority: 'medium',   status: 'resolved', similarity: 80, resolution: 'Fixed Blob MIME type and URL.revokeObjectURL timing' },
  { id: 'SIM-008', title: 'Notification bell count not resetting',   priority: 'low',      status: 'resolved', similarity: 76, resolution: 'Fixed stale closure in markAllRead callback' },
  { id: 'SIM-009', title: 'JWT token not refreshing after expiry',   priority: 'high',     status: 'resolved', similarity: 89, resolution: 'Added Axios response interceptor for 401 auto-refresh' },
  { id: 'SIM-010', title: 'Mobile layout breaks at 375px viewport',  priority: 'medium',   status: 'resolved', similarity: 83, resolution: 'Added missing sm: breakpoint classes to flex containers' },
];

/**
 * analyzeBugDNA — the core Bug DNA Analysis engine.
 * Takes a bug object and returns a full diagnostic report.
 */
export const analyzeBugDNA = (bug) => {
  const text  = `${bug.title} ${bug.description || ''} ${(bug.tags || []).join(' ')}`.toLowerCase();
  const words = text.split(/\s+/);

  // 1. Detect issue type
  const issueType = TYPE_RULES.find(r => r.keywords.some(k => text.includes(k)))
    || { type: 'Logic Error', color: 'bg-zinc-500', textColor: 'text-zinc-600 dark:text-zinc-400', bg: 'bg-zinc-50 dark:bg-zinc-800/50', border: 'border-zinc-200 dark:border-zinc-700' };

  // 2. Detect affected modules (can be multiple)
  const affectedModules = MODULE_RULES
    .filter(r => r.keywords.some(k => text.includes(k)))
    .slice(0, 4);
  if (affectedModules.length === 0) {
    affectedModules.push({ module: 'Core Application', icon: '⚙️', color: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' });
  }

  // 3. Root cause prediction
  const rootCauseRule = ROOT_CAUSE_RULES.find(r => r.keywords.some(k => text.includes(k)));
  const rootCause = rootCauseRule?.cause
    || 'Unexpected state mutation or race condition in async data flow. Review component lifecycle and ensure all side effects are properly cleaned up.';

  // 4. Fix steps
  const fixStepsRule = FIX_STEPS_RULES.find(r => r.keywords.some(k => text.includes(k)));
  const fixSteps = fixStepsRule?.steps || [
    'Reproduce the issue consistently with a minimal test case',
    'Add console.log statements at each step to trace the data flow',
    'Check for recent commits that may have introduced a regression',
    'Review error boundaries and add proper error handling around the affected code',
  ];

  // 5. Similar bugs — score by keyword overlap
  const similarBugs = SIMILAR_BUGS_DB
    .map(b => {
      const bugWords = b.title.toLowerCase().split(/\s+/);
      const overlap  = words.filter(w => w.length > 3 && bugWords.some(bw => bw.includes(w) || w.includes(bw))).length;
      return { ...b, score: overlap };
    })
    .filter(b => b.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  // 6. Confidence score (0–100) based on keyword match strength
  const matchedKeywords = [...TYPE_RULES, ...MODULE_RULES, ...ROOT_CAUSE_RULES]
    .flatMap(r => r.keywords)
    .filter(k => text.includes(k));
  const confidence = Math.min(95, 55 + matchedKeywords.length * 5);

  // 7. Estimated fix time
  const fixTimeMap = { critical: '4–8 hours', high: '2–4 hours', medium: '1–2 hours', low: '30–60 minutes' };
  const estimatedFixTime = fixTimeMap[bug.priority] || '1–2 hours';

  return {
    issueType,
    affectedModules,
    rootCause,
    fixSteps,
    similarBugs,
    confidence,
    estimatedFixTime,
    analyzedAt: new Date().toISOString(),
  };
};

// ── CSV Export ────────────────────────────────────────────────────────────────
export const exportBugsToCSV = (bugs) => {
  const rows = bugs.map(b => [b.id||b._id, b.title, b.priority, b.status, b.assignee||'—', b.reporter||'—', formatDate(b.created||b.createdAt)]);
  const csv  = ['ID,Title,Priority,Status,Assignee,Reporter,Created', ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type:'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a'); a.href = url; a.download = 'bugs.csv'; a.click();
  URL.revokeObjectURL(url);
};
