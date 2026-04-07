import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar } from 'recharts';
import { useBugs } from '../../context/BugContext';
import { CHART_TIMELINE } from '../../utils/dummyData';

const TT = { contentStyle:{ background:'white', border:'none', borderRadius:10, fontSize:12, boxShadow:'0 4px 20px rgba(0,0,0,0.1)' } };

const ChartCard = ({ title, subtitle, children, delay=0 }) => (
  <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay}} className="card">
    <div className="mb-5">
      <h3 className="font-semibold text-zinc-900 dark:text-white">{title}</h3>
      {subtitle&&<p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </motion.div>
);

export default function Analytics() {
  const { bugs, stats } = useBugs();
  const pieData = [
    { name:'Open',        value:stats.open,       color:'#ef4444' },
    { name:'In Progress', value:stats.inProgress, color:'#8b5cf6' },
    { name:'Resolved',    value:stats.resolved,   color:'#10b981' },
  ];
  const barData = ['Critical','High','Medium','Low'].map(p=>({ priority:p, count:bugs.filter(b=>b.priority===p.toLowerCase()).length }));
  const BAR_COLORS = ['#ef4444','#f97316','#f59e0b','#10b981'];
  const resRate = stats.total ? Math.round(stats.resolved/stats.total*100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Analytics</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Visual insights into bug trends and distribution</p>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label:'Total',       value:stats.total,      color:'text-primary-600', bg:'bg-primary-50 dark:bg-primary-900/20' },
          { label:'Open',        value:stats.open,       color:'text-red-600',     bg:'bg-red-50 dark:bg-red-900/20' },
          { label:'In Progress', value:stats.inProgress, color:'text-amber-600',   bg:'bg-amber-50 dark:bg-amber-900/20' },
          { label:'Resolved',    value:stats.resolved,   color:'text-emerald-600', bg:'bg-emerald-50 dark:bg-emerald-900/20' },
        ].map(({label,value,color,bg},i)=>(
          <motion.div key={label} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.05}}
            className={`card flex flex-col items-center text-center py-5 ${bg}`}>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-zinc-500 mt-1 font-medium">{label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Bug Status Distribution" subtitle="Current snapshot" delay={0.1}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={65} outerRadius={100} paddingAngle={4} dataKey="value">
                {pieData.map(e=><Cell key={e.name} fill={e.color}/>)}
              </Pie>
              <Tooltip {...TT}/><Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Priority Distribution" subtitle="Bugs by severity" delay={0.15}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false}/>
              <XAxis dataKey="priority" tick={{fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:12}} axisLine={false} tickLine={false} allowDecimals={false}/>
              <Tooltip {...TT}/>
              <Bar dataKey="count" radius={[6,6,0,0]}>
                {barData.map((_,i)=><Cell key={i} fill={BAR_COLORS[i]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Bugs Over Time" subtitle="Reported vs resolved per month" delay={0.2}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={CHART_TIMELINE}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false}/>
              <XAxis dataKey="month" tick={{fontSize:12}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:12}} axisLine={false} tickLine={false}/>
              <Tooltip {...TT}/><Legend/>
              <Line type="monotone" dataKey="reported" stroke="#ef4444" strokeWidth={2.5} dot={{r:4,fill:'#ef4444'}} activeDot={{r:6}}/>
              <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2.5} dot={{r:4,fill:'#10b981'}} activeDot={{r:6}}/>
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Health Summary" subtitle="Key performance indicators" delay={0.25}>
          <div className="space-y-5">
            {[
              { label:'Resolution Rate',   value:`${resRate}%`,                                                  bar:resRate,                                                  color:'bg-emerald-500' },
              { label:'Critical Bug Rate', value:`${stats.total?Math.round(stats.critical/stats.total*100):0}%`, bar:stats.total?Math.round(stats.critical/stats.total*100):0, color:'bg-red-500' },
              { label:'In Progress Rate',  value:`${stats.total?Math.round(stats.inProgress/stats.total*100):0}%`,bar:stats.total?Math.round(stats.inProgress/stats.total*100):0,color:'bg-primary-500' },
              { label:'Avg Resolution',    value:'3.2 days',                                                     bar:60,                                                       color:'bg-blue-500' },
            ].map(({label,value,bar,color})=>(
              <div key={label}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-zinc-600 dark:text-zinc-400 font-medium">{label}</span>
                  <span className="font-semibold text-zinc-900 dark:text-white">{value}</span>
                </div>
                <div className="h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div initial={{width:0}} animate={{width:`${bar}%`}} transition={{duration:0.8,delay:0.4}} className={`h-full ${color} rounded-full`}/>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
