import dayjs from 'dayjs';

// ── Generate full report data from bugs + stats ───────────────────────────────
export const generateReportData = (bugs, stats, teamWorkload = []) => {
  const now = dayjs();

  // ── Status breakdown ──────────────────────────────────────────────────────
  const statusBreakdown = [
    { label: 'Open',        count: stats.open,       pct: pct(stats.open, stats.total),       color: '#ef4444' },
    { label: 'In Progress', count: stats.inProgress, pct: pct(stats.inProgress, stats.total), color: '#8b5cf6' },
    { label: 'Resolved',    count: stats.resolved,   pct: pct(stats.resolved, stats.total),   color: '#10b981' },
  ];

  // ── Priority breakdown ────────────────────────────────────────────────────
  const priorityBreakdown = ['critical', 'high', 'medium', 'low'].map(p => ({
    label: capitalize(p),
    count: bugs.filter(b => b.priority === p).length,
    pct:   pct(bugs.filter(b => b.priority === p).length, stats.total),
    color: { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#10b981' }[p],
  }));

  // ── Top reporters ─────────────────────────────────────────────────────────
  const reporterMap = {};
  bugs.forEach(b => { if (b.reporter) reporterMap[b.reporter] = (reporterMap[b.reporter] || 0) + 1; });
  const topReporters = Object.entries(reporterMap)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // ── Critical open bugs ────────────────────────────────────────────────────
  const criticalOpen = bugs.filter(b => b.priority === 'critical' && b.status !== 'resolved');

  // ── Oldest open bugs ──────────────────────────────────────────────────────
  const oldestOpen = bugs
    .filter(b => b.status === 'open')
    .sort((a, b) => new Date(a.created) - new Date(b.created))
    .slice(0, 5);

  // ── Health score (0–100) ──────────────────────────────────────────────────
  const healthScore = Math.max(0, Math.min(100,
    stats.resolutionRate
    - (criticalOpen.length * 15)
    - (stats.open > stats.total * 0.5 ? 20 : 0)
    + (stats.resolutionRate > 70 ? 10 : 0)
  ));

  const healthLabel =
    healthScore >= 80 ? { text: 'Healthy',  color: '#10b981', bg: '#f0fdf4' } :
    healthScore >= 50 ? { text: 'Fair',     color: '#f59e0b', bg: '#fffbeb' } :
                        { text: 'At Risk',  color: '#ef4444', bg: '#fef2f2' };

  // ── AI Recommendations ────────────────────────────────────────────────────
  const recommendations = [];

  if (criticalOpen.length > 0) {
    recommendations.push({
      priority: 'URGENT',
      color:    '#ef4444',
      title:    `${criticalOpen.length} critical bug${criticalOpen.length > 1 ? 's' : ''} unresolved`,
      detail:   `Immediately assign and escalate: ${criticalOpen.map(b => `"${b.title}"`).join(', ')}. Critical bugs directly impact users and should be resolved within 24 hours.`,
    });
  }

  if (stats.open > stats.total * 0.6) {
    recommendations.push({
      priority: 'HIGH',
      color:    '#f97316',
      title:    'High open bug ratio detected',
      detail:   `${stats.open} of ${stats.total} bugs (${pct(stats.open, stats.total)}%) are open. Consider a dedicated bug-fix sprint to reduce the backlog before it impacts product quality.`,
    });
  }

  const unassigned = bugs.filter(b => !b.assignee && b.status === 'open').length;
  if (unassigned > 0) {
    recommendations.push({
      priority: 'MEDIUM',
      color:    '#f59e0b',
      title:    `${unassigned} open bug${unassigned > 1 ? 's' : ''} unassigned`,
      detail:   'Unassigned bugs risk being overlooked. Use the auto-assignment engine to distribute them based on developer expertise and workload.',
    });
  }

  if (stats.resolutionRate < 40) {
    recommendations.push({
      priority: 'MEDIUM',
      color:    '#f59e0b',
      title:    'Low resolution rate',
      detail:   `Only ${stats.resolutionRate}% of bugs are resolved. Review developer capacity, sprint planning, and ensure bugs are properly prioritised in the backlog.`,
    });
  }

  const overloadedDevs = teamWorkload.filter(d => d.open > 5);
  if (overloadedDevs.length > 0) {
    recommendations.push({
      priority: 'MEDIUM',
      color:    '#f59e0b',
      title:    `Developer overload: ${overloadedDevs.map(d => d.name).join(', ')}`,
      detail:   'Some developers have more than 5 open bugs. Redistribute workload to prevent burnout and maintain resolution velocity.',
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'INFO',
      color:    '#10b981',
      title:    'System is in good health',
      detail:   'No critical issues detected. Continue monitoring and maintain the current resolution pace to keep the backlog manageable.',
    });
  }

  return {
    generatedAt:      now.format('MMMM D, YYYY [at] h:mm A'),
    reportPeriod:     `${now.subtract(30, 'day').format('MMM D')} – ${now.format('MMM D, YYYY')}`,
    stats,
    statusBreakdown,
    priorityBreakdown,
    topReporters,
    criticalOpen,
    oldestOpen,
    teamWorkload,
    healthScore,
    healthLabel,
    recommendations,
    totalBugs:        stats.total,
    resolutionRate:   stats.resolutionRate,
  };
};

const pct = (n, total) => total ? Math.round((n / total) * 100) : 0;
const capitalize = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
