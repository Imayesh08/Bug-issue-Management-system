import { motion } from 'framer-motion';
import { Bug, ArrowRight, CheckCircle, UserPlus, MessageSquare, Trash2, Edit } from 'lucide-react';
import Avatar from './Avatar';
import { timeAgo } from '../../utils/helpers';

const ACTION_ICON = {
  reported:    { icon: Bug,           color: 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' },
  'changed status to open':        { icon: ArrowRight,   color: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
  'changed status to in-progress': { icon: ArrowRight,   color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
  'changed status to resolved':    { icon: CheckCircle,  color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
  commented:   { icon: MessageSquare, color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
  'deleted bug':{ icon: Trash2,       color: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
  'updated bug':{ icon: Edit,         color: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' },
};

const getActionStyle = (action) => {
  const key = Object.keys(ACTION_ICON).find(k => action.toLowerCase().includes(k));
  return ACTION_ICON[key] || { icon: Bug, color: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400' };
};

export default function ActivityTimeline({ activity = [], maxItems = 10, compact = false }) {
  const items = activity.slice(0, maxItems);

  if (items.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-zinc-400 text-sm">No activity yet</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      {!compact && (
        <div className="absolute left-4 top-0 bottom-0 w-px bg-zinc-100 dark:bg-zinc-800" />
      )}

      <div className="space-y-3">
        {items.map((item, i) => {
          const { icon: Icon, color } = getActionStyle(item.action);
          return (
            <motion.div key={item.id || i}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`flex items-start gap-3 ${!compact ? 'pl-0' : ''}`}>
              {/* Icon */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${color} z-10`}>
                <Icon size={14} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white">{item.user}</span>
                  <span className="text-xs text-zinc-500">{item.action}</span>
                  {item.bugTitle && (
                    <span className="text-xs font-medium text-primary-600 dark:text-primary-400 truncate max-w-[150px]">
                      "{item.bugTitle}"
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-zinc-400 mt-0.5">{timeAgo(item.timestamp)}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
