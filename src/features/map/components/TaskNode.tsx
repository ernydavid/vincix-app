import { memo, useEffect, useRef } from 'react';
import { useTaskStore } from '@/store/task-store';
import { Task } from '@/types';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { GripVertical, Zap, Clock } from 'lucide-react';

interface TaskNodeProps {
  task: Task;
  onPointerDown: (e: React.PointerEvent) => void;
  onRegister: (id: string, el: HTMLDivElement | null) => void;
}

export const TaskNode = memo(function TaskNode({ task, onPointerDown, onRegister }: TaskNodeProps) {
  const { setActiveTask, bringToFront } = useTaskStore();
  const nodeRef = useRef<HTMLDivElement>(null);

  // Register ref with parent
  useEffect(() => {
      if (nodeRef.current) {
          onRegister(task.id, nodeRef.current);
      }
      return () => {
          onRegister(task.id, null);
      };
  }, [task.id, onRegister]);
  
  return (
    <div
      ref={nodeRef}
      onPointerDown={(e) => {
          bringToFront(task.id);
          onPointerDown(e);
      }}
      onClick={() => {
          setActiveTask(task.id);
      }}
      // Use style for positioning to allow direct DOM manipulation of transform
      style={{
        position: 'absolute',
        left: `${task.effort}%`,
        // Invert Y axis: Impact 100% is Top, 0% is Bottom. props.impact is 0-100.
        top: `${100 - task.impact}%`,
        zIndex: task.zIndex || 1, 
        // Center the node on its coordinates (Standard Cartesian centering) + Drag Delta
        transform: 'translate(-50%, -50%) translate3d(var(--dx, 0px), var(--dy, 0px), 0)',
        willChange: 'transform, left, top',
        // Smooth transition for position updates (when dropping or external inference).
        // We disable this via data-dragging attribute during drag.
        transition: 'left 0.3s cubic-bezier(0.2,0.8,0.2,1), top 0.3s cubic-bezier(0.2,0.8,0.2,1)' 
      }}
      className="absolute cursor-grab active:cursor-grabbing w-auto max-w-[200px] data-[dragging=true]:transition-none"
    >
      {/* Urgency Signal - Pulsing Glow */}
      {task.priority === 'urgent' && (
        <div className="absolute -inset-1 rounded-xl bg-red-500/20 blur-md animate-pulse" />
      )}
      
      <Card 
        className={cn(
          "relative flex items-center gap-3 p-4 text-xs backdrop-blur-md border hover:border-primary/50 transition-colors shadow-lg select-none",
          // Glassmorphism & Borders
          "bg-white/[0.03] border-white/10", 
          task.priority === 'urgent' && "border-red-500/50 bg-red-900/10",
          task.priority === 'high' && "border-orange-500/50 bg-orange-900/10",
          task.status === 'done' && "opacity-50 grayscale"
        )}
      >
        <GripVertical className="h-3 w-3 text-zinc-600" />
        <div className="flex flex-col gap-1 w-full">
           <span className={cn("truncate font-medium text-zinc-200 text-sm leading-tight", task.status === 'done' && "line-through text-zinc-500")}>
             {task.title}
           </span>
           
           <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/5">
                <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                    <Zap className={cn("h-3 w-3", task.impact > 70 ? "text-yellow-400 fill-yellow-400/20" : "text-zinc-500")} />
                    <span>{Math.round(task.impact)}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                    <Clock className="h-3 w-3 text-zinc-500" />
                    <span>{Math.round(task.effort)}</span>
                </div>
           </div>
        </div>
      </Card>
      
      {/* Dependency Badge (Mock) */}
      {task.hasDependency && (
         <div className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-yellow-500/20 border border-yellow-500/50 flex items-center justify-center text-[8px] text-yellow-500">
            !
         </div>
      )}
    </div>
  );
});
