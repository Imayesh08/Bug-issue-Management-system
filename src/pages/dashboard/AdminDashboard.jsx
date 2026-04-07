import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bug, CheckCircle, Clock, AlertTriangle, TrendingUp, Zap, Users, Activity, Trophy } from 'lucide-react';
import { useBugs } from '../../context/BugContext';
import { useRealtime } from '../../context/RealtimeContext';
import { useGamification } from '../../context/GamificationContext';
import StatCard from '../../components/ui/StatCard';
import Avatar from '../../components/ui/Avatar';
import OnlinePresence from '../../components/ui/OnlinePresence';
import ActivityTimeline from '../../components/ui/ActivityTimeline';
import BugDetailModal from '../../components/ui/BugDetailModal';
import { priorityColor, statusColor, capitalize, timeAgo, priorityDot } from '../../utils/helpers';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';

const TT = { contentStyle: { background: 'white', border: 'none', borderRadius: 10, fontSize: 12, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' } };

export default function AdminDashboard() {
  const { bugs, stats, activity, teamWorkload } = useBugs();
  const { liveEvents, onlineUsers } = useRealtime();
  const { leaderboard } = useGamification();
  const navigate = useNavigate();
  const [selectedBug, setSelectedBug] = useState(null);

  const recentBugs = bugs.slice(0, 6);
  const criticalBugs = bugs.filter(b => b.priority === 'critical' && b.status !== 'resolved');

  const pieData = [
    { name: 'Open',        value: stats.open,       color: '#ef4444' },
    { name: 'In Progress', value: stats.inProgress, color: '#8b5cf6' },
    { name: 'Resolved',    value: stats.resolved,   color: '#10b981' },
  ];

  return (
    <div className="space-y-6">
      {/* Header with presence */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Dashboard</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Welcome back! Here's your team's overview.</p>
        </div>
        <div className="flex items-center gap-3">
          <OnlinePresence />
          {liveEvents.length > 0 && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-3 py-1.5 rounded-full text-xs font-semibold">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              Live
            </motion.div>
          )}
        </div>
      </div>

      {/* Critical bugs alert */}
      {criticalBugs.length > 0 && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-8 h-8 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center shrink-0">
            <AlertTriangle size={16} className="text-red-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-red-800 dark:text-red-300">
              {criticalBugs.length} critical bug{criticalBugs.length > 1 ? 's' : ''} need attention
            </p>
            <p className="text-xs text-red-600 dark:text-red-400 truncate">
              {criticalBugs.map(b => b.title).join(' · ')}
            </p>
          </div>
          <button onClick={() => setSelectedBug(criticalBugs[0])}
            className="btn-secondary text-xs py-1.5 px-3 border-red-200 dark:border-red-700 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30">
            View
          </button>
        </motion.div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Bug}           label="Total Bugs"   value={stats.total}           trend="2 this week"                                                    gradient="from-primary-500 to-primary-600" delay={0} />
        <StatCard icon={AlertTriangle} label="Open"         value={stats.open}            trendUp={false}                                                        gradient="from-red-500 to-red-600"          delay={0.05} />
        <StatCard icon={Clock}         label="In Progress"  value={stats.inProgress}                                                                             gradient="from-amber-500 to-orange-500"     delay={0.1} />
        <StatCard icon={CheckCircle}   label="Resolved"     value={stats.resolved}        trend={`${stats.resolutionRate}% rate`}                                gradient="from-emerald-500 to-emerald-600"  delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent bugs — clickable */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
            <h3 className="font-semibold text-zinc-900 dark:text-white">Recent Bugs</h3>
            <span className="text-xs text-zinc-400">{bugs.length} total · click to open</span>
          </div>
          <div className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
            {recentBugs.map(bug => (
              <motion.div key={bug.id} whileHover={{ backgroundColor: 'rgba(139,92,246,0.03)' }}
                onClick={() => setSelectedBug(bug)}
                className="flex items-center gap-4 px-6 py-3.5 cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/30">
                <div className={`w-2 h-2 rounded-full shrink-0 ${priorityDot[bug.priority]}`} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-900 dark:text-white text-sm truncate">{bug.title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5">{timeAgo(bug.created)}</p>
                </div>
                <span className={`badge ${priorityColor[bug.priority]}`}>{capitalize(bug.priority)}</span>
                <span className={`badge ${statusColor[bug.status]}`}>{capitalize(bug.status)}</span>
                {bug.assignee
                  ? <Avatar name={bug.assignee} size="xs" />
                  : <span className="text-xs text-zinc-400 w-6">—</span>
                }
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Status pie */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card">
            <h3 className="font-semibold text-zinc-900 dark:text-white mb-3">Status Overview</h3>
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
                  {pieData.map(e => <Cell key={e.name} fill={e.color} />)}
                </Pie>
                <Tooltip {...TT} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-1">
              {pieData.map(({ name, value, color }) => (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                    <span className="text-xs text-zinc-500">{name}</span>
                  </div>
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Live activity */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
            <div className="flex items-center gap-2 mb-3">
              <Activity size={14} className="text-zinc-400" />
              <h3 className="font-semibold text-zinc-900 dark:text-white text-sm">Live Activity</h3>
            </div>
            <ActivityTimeline activity={activity} maxItems={5} compact />
          </motion.div>
        </div>
      </div>

      {/* Team workload */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="card">
        <div className="flex items-center gap-2 mb-5">
          <Users size={16} className="text-zinc-400" />
          <h3 className="font-semibold text-zinc-900 dark:text-white">Team Workload</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teamWorkload.map(dev => (
            <div key={dev.name} className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <Avatar name={dev.name} size="sm" />
                  {onlineUsers.includes(dev.name) && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-800" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">{dev.name}</p>
                  <p className="text-xs text-zinc-400">{dev.assigned} assigned</p>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Open',     value: dev.open,     total: dev.assigned, color: 'bg-red-500' },
                  { label: 'Resolved', value: dev.resolved, total: dev.assigned, color: 'bg-emerald-500' },
                ].map(({ label, value, total, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-zinc-500">{label}</span>
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">{value}</span>
                    </div>
                    <div className="h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${total ? (value / total) * 100 : 0}%` }}
                        transition={{ duration: 0.8, delay: 0.4 }} className={`h-full ${color} rounded-full`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Mini leaderboard */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-amber-500" />
            <h3 className="font-semibold text-zinc-900 dark:text-white">Top Performers</h3>
          </div>
          <button onClick={() => navigate('/leaderboard')} className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium">View all →</button>
        </div>
        <div className="space-y-3">
          {leaderboard.slice(0, 3).map((dev, i) => (
            <motion.div key={dev.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.07 }}
              className="flex items-center gap-3">
              <span className="text-lg shrink-0">{['🥇','🥈','🥉'][i]}</span>
              <Avatar name={dev.name} size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white">{dev.name}</span>
                  <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{dev.points} pts</span>
                </div>
                <div className="h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${leaderboard[0]?.points ? (dev.points / leaderboard[0].points) * 100 : 0}%` }}
                    transition={{ duration: 0.8, delay: 0.5 + i * 0.07 }}
                    className={`h-full rounded-full ${i === 0 ? 'bg-gradient-to-r from-yellow-400 to-amber-500' : i === 1 ? 'bg-gradient-to-r from-zinc-400 to-zinc-500' : 'bg-gradient-to-r from-orange-400 to-amber-600'}`} />
                </div>
              </div>
              <div className="flex gap-0.5 shrink-0">
                {dev.earnedBadges.slice(0, 2).map(b => <span key={b.id} title={b.name} className="text-sm">{b.emoji}</span>)}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Bug detail modal */}
      {selectedBug && <BugDetailModal bug={selectedBug} onClose={() => setSelectedBug(null)} />}
    </div>
  );
}
