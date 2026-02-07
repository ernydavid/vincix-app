import { useTaskStore } from '@/store/task-store';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { motion } from 'framer-motion';

export function AnalyticsView() {
  const { tasks } = useTaskStore();

  // Data preparation
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const highImpactTasks = tasks.filter(t => t.impact > 70).length;
  
  // Status Distribution
  const statusData = [
    { name: 'Todo', value: tasks.filter(t => t.status === 'todo').length, color: '#3b82f6' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, color: '#eab308' },
    { name: 'Done', value: tasks.filter(t => t.status === 'done').length, color: '#22c55e' },
    { name: 'Blocked', value: tasks.filter(t => t.status === 'blocked').length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  // Impact vs Effort Scatter-like distribution (simplified to Quadrants for Bar chart)
  const quadrants = [
    { name: 'Quick Wins (High Impact, Low Effort)', value: tasks.filter(t => t.impact > 50 && t.effort < 50).length },
    { name: 'Major Projects (High Impact, High Effort)', value: tasks.filter(t => t.impact > 50 && t.effort >= 50).length },
    { name: 'Fillers (Low Impact, Low Effort)', value: tasks.filter(t => t.impact <= 50 && t.effort < 50).length },
    { name: 'Thankless Tasks (Low Impact, High Effort)', value: tasks.filter(t => t.impact <= 50 && t.effort >= 50).length },
  ];

  return (
    <div className="h-full w-full overflow-y-auto p-8 bg-[#0A0A0B] rounded-3xl border border-white/5 space-y-8">
        <h2 className="text-3xl font-heading font-bold text-white mb-8">Analytics</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard label="Total Tasks" value={totalTasks} />
            <StatCard label="Completion Rate" value={`${totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0}%`} />
            <StatCard label="High Impact" value={highImpactTasks} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[300px]">
            <div className="bg-white/5 rounded-2xl p-6 border border-white/5 flex flex-col min-h-[300px]">
                <h3 className="text-lg font-bold text-white mb-4">Task Status</h3>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-6 border border-white/5 flex flex-col min-h-[300px]">
                <h3 className="text-lg font-bold text-white mb-4">Focus Distribution</h3>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={quadrants} layout="vertical" margin={{ left: 20 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={150} tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                            <Tooltip 
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
                            />
                            <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <div className="md:col-span-2 bg-white/5 rounded-2xl p-6 border border-white/5 h-[300px] flex flex-col">
                <h3 className="text-lg font-bold text-white mb-4">Effort Load (Capacity)</h3>
                <div className="flex-1 w-full min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <XAxis dataKey="name" tick={{ fill: '#a1a1aa' }} />
                            <YAxis tick={{ fill: '#a1a1aa' }} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Bar dataKey="value" fill="#8884d8" name="Count" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
             </div>
        </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string, value: string | number }) {
    return (
        <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-6 bg-white/5 rounded-2xl border border-white/5"
        >
            <div className="text-zinc-400 text-sm font-medium uppercase tracking-wider mb-2">{label}</div>
            <div className="text-4xl font-bold text-white font-heading">{value}</div>
        </motion.div>
    );
}
