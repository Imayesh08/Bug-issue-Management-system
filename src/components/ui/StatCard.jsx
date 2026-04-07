import { motion } from 'framer-motion';
export default function StatCard({ icon: Icon, label, value, trend, trendUp=true, gradient='from-primary-500 to-primary-600', delay=0 }) {
  return (
    <motion.div
      initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay, duration:0.4 }}
      whileHover={{ y:-2, boxShadow:'0 8px 30px rgba(0,0,0,0.10)' }}
      className="card group cursor-default"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
          <p className="text-3xl font-bold text-zinc-900 dark:text-white mt-1">{value}</p>
          {trend && (
            <p className={`text-xs font-medium mt-1.5 ${trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
              {trendUp ? '↑' : '↓'} {trend}
            </p>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-glow-sm group-hover:shadow-glow transition-shadow`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </motion.div>
  );
}
