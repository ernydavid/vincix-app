import { useTaskStore } from '@/store/task-store';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday,
  addMonths,
  subMonths,
  parse
} from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Zap, Clock, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Task } from '@/types';

export function CalendarView() {
  const { tasks, setActiveTask } = useTaskStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentMonth)),
    end: endOfWeek(endOfMonth(currentMonth))
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const [expandedDate, setExpandedDate] = useState<string | null>(null);

  // Group tasks by date
  const tasksByDate = tasks.reduce((acc, task) => {
      // STRICT: Only show tasks with a due date on the calendar
      if (!task.dueDate) return acc;
      
      const dateKey = format(new Date(task.dueDate), 'yyyy-MM-dd');
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(task);
      return acc;
  }, {} as Record<string, Task[]>);

  // Chunk days into weeks
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="h-full flex flex-col p-6 bg-[#09090b] text-white overflow-y-auto">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="text-3xl font-bold tracking-tight">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center gap-1 bg-white/5 rounded-full p-1 border border-white/10">
            <button onClick={prevMonth} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button onClick={nextMonth} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <button 
            onClick={() => setCurrentMonth(new Date())}
            className="rounded-full border border-white/10 flex items-center gap-2 p-3 hover:bg-white/10 rounded-full transition-colors"
        >
            <Clock className="h-4 w-4" />
            <span className="text-xs font-medium">Today</span>
        </button>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 mb-2 shrink-0">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center text-sm font-medium text-zinc-500 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Rows */}
      <div className="flex flex-col gap-px bg-white/10 border border-white/10 rounded-2xl overflow-hidden shadow-2xl overflow-y-auto">
        {weeks.map((week, weekIdx) => {
            const isWeekExpanded = week.some(d => format(d, 'yyyy-MM-dd') === expandedDate);

            return (
                <div key={weekIdx} className="flex flex-col bg-[#09090b]">
                    {/* Week Row */}
                    <div className="grid grid-cols-7 gap-px bg-[#09090b]">
                        {week.map(day => {
                            const dateKey = format(day, 'yyyy-MM-dd');
                            const dayTasks = tasksByDate[dateKey] || [];
                            const isCurrentMonth = isSameMonth(day, currentMonth);
                            const isCurrentDay = isToday(day);
                            const isSelected = expandedDate === dateKey;

                            return (
                                <div
                                    key={dateKey}
                                    onClick={() => setExpandedDate(isSelected ? null : dateKey)}
                                    className={cn(
                                        "relative p-2 min-h-[100px] flex flex-col gap-1 transition-colors cursor-pointer group hover:bg-white/5",
                                        !isCurrentMonth && "bg-[#09090b]/50 text-zinc-600",
                                        isCurrentDay && "bg-white/[0.03]",
                                        isSelected && "bg-white/[0.08]"
                                    )}
                                >
                                    <span className={cn(
                                        "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1",
                                        isCurrentDay ? "bg-primary text-primary-foreground" : "text-zinc-400 group-hover:text-zinc-200"
                                    )}>
                                        {format(day, 'd')}
                                    </span>
                                    
                                    {/* Compact Views (Dots/Pills) */}
                                    <div className="flex flex-col gap-1 overflow-hidden">
                                        {dayTasks.slice(0, 3).map(task => (
                                            <div 
                                                key={task.id} 
                                                className={cn(
                                                    "h-1.5 w-full rounded-full bg-white/20", 
                                                    task.priority === 'urgent' && "bg-red-500",
                                                    task.priority === 'high' && "bg-orange-500",
                                                    task.projectId && "bg-blue-500"
                                                )}
                                            />
                                        ))}
                                        {dayTasks.length > 3 && (
                                            <span className="text-[10px] text-zinc-500 pl-1">+{dayTasks.length - 3} more</span>
                                        )}
                                    </div>
                                    
                                    {/* Selection Indicator */}
                                    {isSelected && (
                                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[6px] border-b-white/10" />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Inline Expansion Row */}
                    <AnimatePresence>
                    {isWeekExpanded && expandedDate && (
                         <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-white/[0.02] border-t border-b border-white/5 overflow-hidden"
                         >
                             <div className="p-6">
                                 <div className="flex items-center justify-between mb-4">
                                     <h3 className="text-xl font-bold">{format(parse(expandedDate, 'yyyy-MM-dd', new Date()), 'EEEE, MMMM do')}</h3>
                                     <button 
                                         onClick={() => setExpandedDate(null)}
                                         className="text-xs text-zinc-500 hover:text-white"
                                     >
                                         <X className="h-4 w-4" />
                                     </button>
                                 </div>
                                 
                                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                     {tasksByDate[expandedDate]?.map(task => (
                                         <button
                                              key={task.id}
                                              onClick={() => setActiveTask(task.id)}
                                              className="text-left p-4 rounded-xl bg-[#09090b] border border-white/10 hover:border-primary/50 transition-all group flex flex-col gap-2 shadow-sm"
                                         >
                                             <div className="flex items-center justify-between">
                                                <span className={cn("font-medium text-sm truncate", task.status === 'done' && "line-through text-zinc-500")}>{task.title}</span>
                                                {task.priority === 'urgent' && <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />}
                                             </div>
                                             <div className="flex items-center gap-3 text-xs text-zinc-500">
                                                {task.projectId && <span className="text-blue-400 font-mono bg-blue-400/10 px-1.5 py-0.5 rounded">#{task.projectId}</span>}
                                                <div className="flex items-center gap-1"><Zap className="h-3 w-3" /> {task.impact}</div>
                                                <div className="flex items-center gap-1"><Clock className="h-3 w-3" /> {task.effort}</div>
                                             </div>
                                         </button>
                                     ))}
                                     {(!tasksByDate[expandedDate] || tasksByDate[expandedDate].length === 0) && (
                                         <div className="col-span-full py-8 text-center text-zinc-500 text-sm italic">
                                             No tasks due on this day.
                                         </div>
                                     )}
                                 </div>
                             </div>
                         </motion.div>
                    )}
                    </AnimatePresence>
                </div>
            );
        })}
      </div>
    </div>
  );
}
