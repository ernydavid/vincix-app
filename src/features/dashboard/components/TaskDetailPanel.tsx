import { motion, AnimatePresence } from "framer-motion";
import { useTaskStore } from "@/store/task-store";
import { X, Calendar as CalendarIcon, Flag, Activity, Layers, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";

export function TaskDetailPanel() {
  const { tasks, activeTaskId, setActiveTask, updateTask, removeTask } =
    useTaskStore();
  const task = tasks.find((t) => t.id === activeTaskId);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Close calendar when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setIsCalendarOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Local state for editing (optional, could edit directly in store)
  // implementing direct update for speed

  // Local state for editing (optional, could edit directly in store)
  // implementing direct update for speed

  return (
    <AnimatePresence>
      {task && (
        <motion.div
          key="task-detail-panel"
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="absolute right-0 top-0 bottom-0 w-[400px] bg-background/95 backdrop-blur-xl border-l border-border z-40 flex flex-col shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  task.status === "done"
                    ? "bg-green-500"
                    : task.status === "in-progress"
                      ? "bg-blue-500"
                      : "bg-muted-foreground",
                )}
              />
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">
                {task.status}
              </span>
            </div>
            <button
              onClick={() => setActiveTask(null)}
              className="rounded-full p-2 hover:bg-muted transition-colors"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 flex-1 overflow-y-auto">
            <textarea
              value={task.title}
              onChange={(e) => updateTask(task.id, { title: e.target.value })}
              className="w-full bg-transparent text-2xl font-heading font-bold text-foreground focus:outline-none resize-none mb-6 placeholder:text-muted-foreground/50"
              rows={2}
            />

            <div className="space-y-6">
               {/* Due Date & Metadata */}
               <div className="flex items-center gap-4">
                  <div className="relative" ref={calendarRef}>
                    <button
                      onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-colors text-sm font-medium",
                        task.dueDate 
                          ? "bg-primary/10 border-primary/20 text-primary" 
                          : "bg-card border-border text-muted-foreground hover:bg-muted"
                      )}
                    >
                      <CalendarIcon className="h-4 w-4" />
                      {task.dueDate ? format(new Date(task.dueDate), "MMM d, yyyy") : "Set Due Date"}
                    </button>
                    
                    <AnimatePresence>
                      {isCalendarOpen && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          className="absolute top-full left-0 mt-2 z-50"
                        >
                          <Calendar 
                            selected={task.dueDate ? new Date(task.dueDate) : undefined}
                            onSelect={(date) => {
                              updateTask(task.id, { dueDate: date.getTime() });
                              setIsCalendarOpen(false);
                            }}
                            className="bg-card shadow-2xl border-border"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
               </div>

              {/* Properties Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-card border border-border space-y-2">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                    <Activity className="h-3 w-3" /> Impact
                  </div>
                  <div className="text-xl font-bold text-foreground">
                    {Math.round(task.impact)}
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={task.impact}
                    onChange={(e) =>
                      updateTask(task.id, { impact: parseInt(e.target.value) })
                    }
                    className="w-full h-1 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
                  />
                </div>
                <div className="p-4 rounded-xl bg-card border border-border space-y-2">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium uppercase tracking-wider">
                    <Clock className="h-3 w-3" /> Effort
                  </div>
                  <div className="text-xl font-bold text-foreground">
                    {Math.round(task.effort)}
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={task.effort}
                    onChange={(e) =>
                      updateTask(task.id, { effort: parseInt(e.target.value) })
                    }
                    className="w-full h-1 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
                  />
                </div>
              </div>

              {/* Metadata List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Flag className="h-4 w-4" /> Priority
                  </span>
                  <select
                    value={task.priority}
                    onChange={(e) =>
                      updateTask(task.id, { priority: e.target.value as 'low' | 'medium' | 'high' | 'urgent' })
                    }
                    className="bg-transparent text-sm text-foreground focus:outline-none text-right cursor-pointer py-1 pl-2"
                  >
                    <option
                      value="low"
                      className="bg-background text-foreground"
                    >
                      Low
                    </option>
                    <option
                      value="medium"
                      className="bg-background text-foreground"
                    >
                      Medium
                    </option>
                    <option
                      value="high"
                      className="bg-background text-foreground"
                    >
                      High
                    </option>
                    <option
                      value="urgent"
                      className="bg-background text-foreground"
                    >
                      Urgent
                    </option>
                  </select>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Layers className="h-4 w-4" /> Status
                  </span>
                  <select
                    value={task.status}
                    onChange={(e) =>
                      updateTask(task.id, { status: e.target.value as 'todo' | 'in-progress' | 'done' | 'blocked' })
                    }
                    className="bg-transparent text-sm text-foreground focus:outline-none text-right cursor-pointer py-1 pl-2"
                  >
                    <option value="todo" className="bg-background text-foreground">To Do</option>
                    <option value="in-progress" className="bg-background text-foreground">In Progress</option>
                    <option value="done" className="bg-background text-foreground">Done</option>
                    <option value="blocked" className="bg-background text-foreground">Blocked</option>
                  </select>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-border">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Layers className="h-4 w-4" /> Project
                  </span>
                  <div className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={task.projectId || ''}
                        onChange={(e) => updateTask(task.id, { projectId: e.target.value })}
                        placeholder="No Project"
                        className="bg-transparent text-sm text-foreground text-right focus:outline-none placeholder:text-muted-foreground/50 w-32"
                      />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-8">
                <button
                  onClick={() => {
                    removeTask(task.id);
                    setActiveTask(null);
                  }}
                  className="w-full py-3 rounded-lg border border-destructive/20 text-destructive hover:bg-destructive/10 transition-colors text-sm font-medium"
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
