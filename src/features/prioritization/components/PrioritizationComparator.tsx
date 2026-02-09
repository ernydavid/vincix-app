import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '@/store/task-store';
import { Task } from '@/types';
import { X, Trophy, Zap, Clock, Swords } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PrioritizationComparator({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { tasks, updateTask } = useTaskStore();
  
  // Simple state to track the current pair being compared
  const [pair, setPair] = useState<[Task, Task] | null>(null);

  // Initialize pair if needed
  const startSession = () => {
    const todoTasks = tasks.filter(t => t.status === 'todo');
    if (todoTasks.length < 2) return;
    
    // Pick two random tasks ensuring they are different
    const t1 = todoTasks[Math.floor(Math.random() * todoTasks.length)];
    let t2 = todoTasks[Math.floor(Math.random() * todoTasks.length)];
    
    // Safety break counter to prevent infinite loop if data is weird
    let attempts = 0;
    while (t1.id === t2.id && attempts < 10) {
        t2 = todoTasks[Math.floor(Math.random() * todoTasks.length)];
        attempts++;
    }
    
    if (t1.id !== t2.id) {
        setPair([t1, t2]);
    }
  };

  const handleChoice = (winner: Task, loser: Task) => {
    // Boost winner impact slightly, lower loser impact slightly
    updateTask(winner.id, { impact: Math.min(100, winner.impact + 5) });
    updateTask(loser.id, { impact: Math.max(0, loser.impact - 5) });
    
    // Next pair
    startSession();
  };

  return (
    <AnimatePresence mode='wait' onExitComplete={() => setPair(null)}> 
      {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 backdrop-blur-md"
      >
          {/* Header & Close */}
          <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
              <div className="flex items-center gap-2 text-white/50">
                  <Swords className="h-5 w-5" />
                  <span className="font-bold tracking-widest text-sm uppercase">Battle Mode</span>
              </div>
              <button 
                onClick={onClose}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-full text-white transition-colors group"
              >
                  <X className="h-6 w-6 group-hover:rotate-90 transition-transform" />
              </button>
          </div>

        <div className="w-full max-w-6xl p-6 flex flex-col items-center justify-center min-h-[80vh]">
            {!pair ? (
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center max-w-md"
                >
                    <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-primary/20">
                        <Trophy className="h-10 w-10 text-primary" />
                    </div>
                    <h2 className="text-4xl font-heading font-bold text-white mb-4">Prioritization Battle</h2>
                    <p className="text-zinc-400 mb-10 text-lg">Compare tasks side-by-side to refine their Impact scores. Choose the one that feels more important right now.</p>
                    
                    <button 
                        onClick={startSession}
                        className="px-8 py-4 bg-primary text-white rounded-full font-bold text-xl hover:scale-105 hover:shadow-lg hover:shadow-primary/25 transition-all w-full md:w-auto"
                    >
                        Start Session
                    </button>
                    
                    <p className="mt-6 text-zinc-600 text-sm">Requires at least 2 active &apos;To Do&apos; tasks</p>
                </motion.div>
            ) : (
                <div className="flex flex-col items-center w-full gap-8">
                     <div className="text-center mb-4">
                        <h3 className="text-2xl font-bold text-white">Which is easier for you?</h3>
                        <p className="text-zinc-500">Select the task that brings highest value</p>
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 items-stretch justify-center w-full">
                        {/* Task A */}
                        <ComparisonCard 
                            task={pair[0]} 
                            onClick={() => handleChoice(pair[0], pair[1])} 
                            color="blue"
                            shortcut="1"
                        />
                        
                        {/* VS Divider */}
                        <div className="flex items-center justify-center shrink-0 relative">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent w-px mx-auto md:hidden" />
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent h-px my-auto hidden md:block" />
                            
                            <div className="relative bg-black border-[4px] border-black rounded-full z-10">
                                <div className="bg-white/10 rounded-full w-16 h-16 flex items-center justify-center border border-white/10 shadow-xl backdrop-blur-xl">
                                    <span className="font-black text-xl italic text-white/80">VS</span>
                                </div>
                            </div>
                        </div>

                        {/* Task B */}
                        <ComparisonCard 
                            task={pair[1]} 
                            onClick={() => handleChoice(pair[1], pair[0])} 
                            color="red"
                            shortcut="2"
                        />
                    </div>

                    <button 
                        onClick={() => setPair(null)}
                        className="mt-12 text-zinc-500 hover:text-white transition-colors text-sm font-medium uppercase tracking-widest border-b border-transparent hover:border-white/20 pb-1"
                    >
                        End Session
                    </button>
                </div>
            )}
        </div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}

function ComparisonCard({ task, onClick, color, shortcut }: { task: Task; onClick: () => void; color: 'blue' | 'red'; shortcut: string }) {
    const borderColor = color === 'blue' ? 'group-hover:border-blue-500/50' : 'group-hover:border-red-500/50';
    const ringColor = color === 'blue' ? 'group-hover:ring-blue-500/20' : 'group-hover:ring-red-500/20';
    const bgGradient = color === 'blue' ? 'from-blue-500/10' : 'from-red-500/10';

    return (
        <motion.button
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={cn(
                "group relative flex-1 flex flex-col items-center justify-center p-8 md:p-12 rounded-[2rem] bg-zinc-900/50 border border-white/5 transition-all w-full max-w-lg",
                borderColor
            )}
        >
            {/* Background Hover Gradient */}
            <div className={cn("absolute inset-0 rounded-[2rem] bg-gradient-to-b to-transparent opacity-0 group-hover:opacity-100 transition-opacity", bgGradient)} />
            
            <div className="relative z-10 flex flex-col items-center text-center">
                <span className="mb-6 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-white/50">
                    Option {shortcut}
                </span>

                <h3 className="text-3xl md:text-4xl font-heading font-bold text-white mb-8 leading-tight line-clamp-3">
                    {task.title}
                </h3>

                <div className="flex gap-8">
                    <div className="flex flex-col items-center gap-1">
                        <div className="p-2 rounded-full bg-white/5 text-yellow-500 mb-1">
                             <Zap className="h-5 w-5" />
                        </div>
                        <span className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Impact</span>
                        <span className="text-xl font-bold text-white">{Math.round(task.impact)}</span>
                    </div>
                    <div className="w-px bg-white/10" />
                    <div className="flex flex-col items-center gap-1">
                        <div className="p-2 rounded-full bg-white/5 text-blue-400 mb-1">
                             <Clock className="h-5 w-5" />
                        </div>
                        <span className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Effort</span>
                        <span className="text-xl font-bold text-white">{Math.round(task.effort)}</span>
                    </div>
                </div>
            </div>
            
            {/* Keyboard Shortcut Indicator */}
            <div className="absolute bottom-4 right-4 text-[10px] bg-white/5 px-2 py-1 rounded text-white/20 font-mono hidden md:block">
                Press {shortcut}
            </div>

            <div className={cn("absolute inset-0 rounded-[2rem] ring-0 transition-all", ringColor, "group-hover:ring-4")} />
        </motion.button>
    )
}
