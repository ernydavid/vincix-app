import { useTaskStore } from '@/store/task-store';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Clock, Calendar } from 'lucide-react';

export function TimelineView() {
  const { tasks } = useTaskStore();
  
  // Sort by createdAt for now (mock timeline)
  const sortedTasks = [...tasks].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="h-full w-full overflow-y-auto p-8 bg-[#0A0A0B] rounded-3xl border border-white/5 relative">
        <div className="absolute left-12 top-0 bottom-0 w-px bg-white/10" />
        
        <div className="space-y-12">
            {sortedTasks.map((task, index) => (
                <motion.div 
                    key={task.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative flex items-center gap-8 pl-12"
                >
                    <div className="absolute left-[-5px] h-3 w-3 rounded-full bg-primary border-4 border-[#0A0A0B]" />
                    
                    <div className="flex-1 p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs text-zinc-500 font-mono">
                                {format(task.createdAt, 'MMM d, h:mm a')}
                            </span>
                            <span className="text-xs font-bold uppercase text-zinc-400 border border-white/10 px-2 py-1 rounded-full">
                                {task.priority}
                            </span>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{task.title}</h3>
                        <div className="flex gap-4 text-sm text-zinc-400">
                             <div className="flex items-center gap-1"><Clock className="h-3 w-3" /> Effort: {Math.round(task.effort)}</div>
                        </div>
                    </div>
                </motion.div>
            ))}
            
            {sortedTasks.length === 0 && (
                <div className="text-center text-zinc-500 pt-20">
                    No tasks found. Add some to see the timeline!
                </div>
            )}
        </div>
    </div>
  );
}
