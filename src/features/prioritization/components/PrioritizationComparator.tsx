import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '@/store/task-store';
import { Task } from '@/types';
import { X, Trophy, Zap, Clock } from 'lucide-react';

export function PrioritizationComparator({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { tasks, updateTask } = useTaskStore();
  
  // Simple state to track the current pair being compared
  const [pair, setPair] = useState<[Task, Task] | null>(null);

  // Initialize pair if needed
  const startSession = () => {
    const todoTasks = tasks.filter(t => t.status === 'todo');
    if (todoTasks.length < 2) return;
    // Pick two random tasks
    const t1 = todoTasks[Math.floor(Math.random() * todoTasks.length)];
    let t2 = todoTasks[Math.floor(Math.random() * todoTasks.length)];
    while (t1.id === t2.id) {
        t2 = todoTasks[Math.floor(Math.random() * todoTasks.length)];
    }
    setPair([t1, t2]);
  };

  const handleChoice = (winner: Task, loser: Task) => {
    // Boost winner impact slightly, lower loser impact slightly
    updateTask(winner.id, { impact: Math.min(100, winner.impact + 5) });
    updateTask(loser.id, { impact: Math.max(0, loser.impact - 5) });
    
    // Next pair
    startSession();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      >
        <div className="relative w-full max-w-4xl p-6">
            <button 
                onClick={onClose}
                className="absolute top-0 right-0 p-4 text-zinc-500 hover:text-white"
            >
                <X className="h-6 w-6" />
            </button>

            <div className="text-center mb-12">
                <h2 className="text-3xl font-heading font-bold text-white mb-2">Battle Mode</h2>
                <p className="text-zinc-400">Which task is more important right now?</p>
            </div>

            {!pair ? (
                <div className="text-center">
                    <button 
                        onClick={startSession}
                        className="px-8 py-3 bg-primary text-white rounded-full font-bold text-lg hover:scale-105 transition-transform"
                    >
                        Start Prioritization
                    </button>
                    <p className="mt-4 text-zinc-500 text-sm">Requires at least 2 active tasks</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <ComparisonCard task={pair[0]} onClick={() => handleChoice(pair[0], pair[1])} />
                    
                    <div className="hidden md:flex justify-center items-center">
                        <div className="bg-white/10 rounded-full p-4 text-xl font-bold text-white">VS</div>
                    </div>

                    <ComparisonCard task={pair[1]} onClick={() => handleChoice(pair[1], pair[0])} />
                </div>
            )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function ComparisonCard({ task, onClick }: { task: Task; onClick: () => void }) {
    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="group relative flex flex-col items-center justify-center p-12 aspect-square rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/50 transition-all text-center"
        >
            <Trophy className="h-12 w-12 text-zinc-600 group-hover:text-primary mb-6 transition-colors" />
            <h3 className="text-2xl font-bold text-white mb-4">{task.title}</h3>
            <div className="flex gap-6 text-sm text-zinc-400">
                <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <span className="font-bold text-white">{Math.round(task.impact)}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-zinc-500" />
                    <span className="font-medium">{Math.round(task.effort)}</span>
                </div>
            </div>
            
            <div className="absolute inset-0 rounded-3xl ring-2 ring-primary/0 group-hover:ring-primary/50 transition-all" />
        </motion.button>
    )
}
