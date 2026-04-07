import { motion, AnimatePresence } from 'framer-motion';
import { useRealtime } from '../../context/RealtimeContext';
import Avatar from './Avatar';

export default function OnlinePresence({ className = '' }) {
  const { onlineUsers } = useRealtime();

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="flex -space-x-2">
        <AnimatePresence>
          {onlineUsers.slice(0, 4).map(name => (
            <motion.div key={name} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.2 }}
              className="relative" title={`${name} is online`}>
              <Avatar name={name} size="xs" />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white dark:border-zinc-900" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {onlineUsers.length > 0 && (
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {onlineUsers.length} online
        </span>
      )}
    </div>
  );
}
