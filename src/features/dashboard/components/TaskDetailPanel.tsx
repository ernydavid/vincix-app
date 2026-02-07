import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '@/store/task-store';
import { X, Calendar, Flag, Activity, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

export function TaskDetailPanel() {
  const { tasks, activeTaskId, setActiveTask, updateTask, removeTask } = useTaskStore();
  const task = tasks.find((t) => t.id === activeTaskId);
  
  // Local state for editing (optional, could edit directly in store)
  // implementing direct update for speed
  
  if (!activeTaskId) return null;

  return (
    <AnimatePresence>
      {task && (
        <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute right-0 top-0 bottom-0 w-[400px] bg-[#0A0A0B]/95 backdrop-blur-xl border-l border-white/5 z-40 flex flex-col shadow-2xl"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div className="flex items-center gap-2">
                    <span className={cn(
                        "h-2 w-2 rounded-full",
                        task.status === 'done' ? "bg-green-500" : 
                        task.status === 'in-progress' ? "bg-blue-500" : "bg-zinc-500"
                    )} />
                    <span className="text-xs uppercase tracking-widest text-zinc-500 font-bold">{task.status}</span>
                </div>
                <button 
                  onClick={() => setActiveTask(null)}
                  className="rounded-full p-2 hover:bg-white/5 transition-colors"
                >
                    <X className="h-4 w-4 text-zinc-400" />
                </button>
            </div>

            {/* Content */}
            <div className="p-6 flex-1 overflow-y-auto">
                <textarea
                    value={task.title}
                    onChange={(e) => updateTask(task.id, { title: e.target.value })}
                    className="w-full bg-transparent text-2xl font-heading font-bold text-white focus:outline-none resize-none mb-6"
                    rows={2}
                />
                
                <div className="space-y-6">
                    {/* Properties Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                             <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium uppercase tracking-wider">
                                <Activity className="h-3 w-3" /> Impact
                             </div>
                             <div className="text-xl font-bold text-white">{Math.round(task.impact)}</div>
                             <input 
                                type="range" 
                                min="0" max="100" 
                                value={task.impact} 
                                onChange={(e) => updateTask(task.id, { impact: parseInt(e.target.value) })}
                                className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
                             />
                        </div>
                        <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-2">
                             <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium uppercase tracking-wider">
                                <Activity className="h-3 w-3" /> Effort
                             </div>
                             <div className="text-xl font-bold text-white">{Math.round(task.effort)}</div>
                             <input 
                                type="range" 
                                min="0" max="100" 
                                value={task.effort} 
                                onChange={(e) => updateTask(task.id, { effort: parseInt(e.target.value) })}
                                className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
                             />
                        </div>
                    </div>

                    {/* Metadata List */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between py-2 border-b border-white/5">
                            <span className="flex items-center gap-2 text-sm text-zinc-400">
                                <Flag className="h-4 w-4" /> Priority
                            </span>
                             <select 
                                value={task.priority}
                                onChange={(e) => updateTask(task.id, { priority: e.target.value as any })}
                                className="bg-transparent text-sm text-white focus:outline-none text-right appearance-none cursor-pointer"
                             >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="urgent">Urgent</option>
                             </select>
                        </div>
                        
                         <div className="flex items-center justify-between py-2 border-b border-white/5">
                            <span className="flex items-center gap-2 text-sm text-zinc-400">
                                <Layers className="h-4 w-4" /> Status
                            </span>
                             <select 
                                value={task.status}
                                onChange={(e) => updateTask(task.id, { status: e.target.value as any })}
                                className="bg-transparent text-sm text-white focus:outline-none text-right appearance-none cursor-pointer"
                             >
                                <option value="todo">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="done">Done</option>
                                <option value="blocked">Blocked</option>
                             </select>
                        </div>
                    </div>

                   {/* Actions */}
                   <div className="pt-8">
                      <button 
                        onClick={() => {
                            removeTask(task.id);
                            setActiveTask(null);
                        }}
                        className="w-full py-3 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors text-sm font-medium"
                      >
                        Delete Task
                      </button>
                   </div>
                </div>
            </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
