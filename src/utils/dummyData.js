export const BUGS = [
  { id:1, title:'Login page crashes on mobile Safari', priority:'critical', status:'open',        assignee:'Dave Dev',  reporter:'Tina Tester', created:'2024-06-01', tags:['auth','mobile'] },
  { id:2, title:'Dashboard charts not rendering',      priority:'high',     status:'in-progress', assignee:'Dave Dev',  reporter:'Alice Admin', created:'2024-06-03', tags:['charts','ui'] },
  { id:3, title:'Export CSV button missing',           priority:'medium',   status:'open',        assignee:null,        reporter:'Tina Tester', created:'2024-06-05', tags:['export'] },
  { id:4, title:'Notification bell not updating',      priority:'low',      status:'resolved',    assignee:'Dave Dev',  reporter:'Tina Tester', created:'2024-06-06', tags:['notifications'] },
  { id:5, title:'Dark mode flicker on reload',         priority:'low',      status:'open',        assignee:null,        reporter:'Alice Admin', created:'2024-06-07', tags:['ui','theme'] },
  { id:6, title:'API timeout on large datasets',       priority:'high',     status:'in-progress', assignee:'Dave Dev',  reporter:'Alice Admin', created:'2024-06-08', tags:['api','performance'] },
  { id:7, title:'Password reset email not sent',       priority:'critical', status:'open',        assignee:null,        reporter:'Tina Tester', created:'2024-06-09', tags:['auth','email'] },
  { id:8, title:'Kanban drag-drop broken in Firefox',  priority:'medium',   status:'resolved',    assignee:'Dave Dev',  reporter:'Tina Tester', created:'2024-06-10', tags:['kanban','browser'] },
];

export const NOTIFICATIONS = [
  { id:1, message:'Bug #1 assigned to you',                    time:'2 min ago',  read:false, type:'assign' },
  { id:2, message:'Bug #2 status changed to In Progress',      time:'1 hr ago',   read:false, type:'status' },
  { id:3, message:'Bug #4 has been resolved',                  time:'3 hrs ago',  read:true,  type:'resolve' },
  { id:4, message:'New bug #7 reported by Tina',               time:'5 hrs ago',  read:true,  type:'new' },
  { id:5, message:'Bug #6 priority escalated to High',         time:'1 day ago',  read:true,  type:'priority' },
];

export const ACTIVITY = [
  { id:1, action:'Bug #7 reported',               user:'Tina Tester', time:'5 min ago',  icon:'bug' },
  { id:2, action:'Bug #2 moved to In Progress',   user:'Dave Dev',    time:'1 hr ago',   icon:'arrow' },
  { id:3, action:'Bug #4 resolved',               user:'Dave Dev',    time:'3 hrs ago',  icon:'check' },
  { id:4, action:'Bug #1 assigned to Dave Dev',   user:'Alice Admin', time:'5 hrs ago',  icon:'assign' },
];

export const KANBAN_DATA = {
  todo: {
    id:'todo', title:'To Do', color:'from-zinc-500/10 to-zinc-400/5',
    items:[
      { id:'k1', title:'Export CSV button missing',       priority:'medium',   assignee:'Unassigned' },
      { id:'k2', title:'Dark mode flicker on reload',     priority:'low',      assignee:'Unassigned' },
      { id:'k3', title:'Password reset email not sent',   priority:'critical', assignee:'Unassigned' },
    ],
  },
  'in-progress': {
    id:'in-progress', title:'In Progress', color:'from-blue-500/10 to-blue-400/5',
    items:[
      { id:'k4', title:'Dashboard charts not loading',    priority:'high',     assignee:'Dave Dev' },
      { id:'k5', title:'API timeout on large datasets',   priority:'high',     assignee:'Dave Dev' },
    ],
  },
  done: {
    id:'done', title:'Done', color:'from-emerald-500/10 to-emerald-400/5',
    items:[
      { id:'k6', title:'Notification bell not updating',  priority:'low',      assignee:'Dave Dev' },
      { id:'k7', title:'Kanban drag-drop in Firefox',     priority:'medium',   assignee:'Dave Dev' },
    ],
  },
};

export const CHART_STATUS   = [{ name:'Open', value:4, color:'#ef4444' },{ name:'In Progress', value:2, color:'#8b5cf6' },{ name:'Resolved', value:2, color:'#10b981' }];
export const CHART_PRIORITY = [{ priority:'Critical',count:2 },{ priority:'High',count:2 },{ priority:'Medium',count:2 },{ priority:'Low',count:2 }];
export const CHART_TIMELINE = [
  { month:'Jan', reported:5, resolved:3 },{ month:'Feb', reported:8, resolved:6 },
  { month:'Mar', reported:12,resolved:9 },{ month:'Apr', reported:7, resolved:10 },
  { month:'May', reported:15,resolved:11},{ month:'Jun', reported:8, resolved:7 },
];

// ── Heatmap seed data ─────────────────────────────────────────────────────────
// Each entry: { module, week, bugs, critical, resolved }
// 12 weeks × 10 modules = 120 cells
export const HEATMAP_MODULES = [
  'Authentication', 'API Layer', 'UI Components', 'Database',
  'Performance',    'Notifications', 'Kanban Board', 'Analytics',
  'File System',    'Mobile / Responsive',
];

// Generate deterministic heatmap data for 12 weeks
const seed = (m, w) => ((m * 7 + w * 13) % 17 + (m * 3 + w * 5) % 11);
export const HEATMAP_DATA = HEATMAP_MODULES.map((module, mi) =>
  Array.from({ length: 12 }, (_, wi) => {
    const base     = seed(mi, wi);
    const bugs     = Math.max(0, (base % 8));
    const critical = bugs > 4 ? Math.floor(bugs * 0.4) : bugs > 2 ? 1 : 0;
    const resolved = Math.min(bugs, Math.floor(bugs * 0.6));
    return { module, week: wi + 1, bugs, critical, resolved, open: bugs - resolved };
  })
);

// Weekly labels
export const WEEK_LABELS = Array.from({ length: 12 }, (_, i) => {
  const d = new Date('2024-01-01');
  d.setDate(d.getDate() + i * 7);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
});
