import { memo, useEffect, useRef } from 'react';
import { useTaskStore } from '@/store/task-store';
import { Task } from '@/types';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { GripVertical, Zap, Clock, Battery, BatteryLow, BatteryMedium, BatteryFull } from 'lucide-react';
import { getTaskEnergyLevel, getTaskEnergyScore } from '@/lib/task-energy';

interface TaskNodeProps {
  task: Task;
  onPointerDown: (e: React.PointerEvent) => void;
  onRegister: (id: string, el: HTMLDivElement | null) => void;
  style?: React.CSSProperties;
}

export const TaskNode = memo(function TaskNode({ task, onPointerDown, onRegister, style }: TaskNodeProps) {
  const { setActiveTask, bringToFront, energyMode } = useTaskStore(); // Subscribe to energyMode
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

  // Derive Energy Level (Runtime only, efficient)
  const energyScore = getTaskEnergyScore(task);
  const energyLevel = getTaskEnergyLevel(energyScore);

  // ... existing refs and effects ...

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
        transition: 'left 0.3s cubic-bezier(0.2,0.8,0.2,1), top 0.3s cubic-bezier(0.2,0.8,0.2,1)',
        ...style 
      }}
      className="absolute cursor-grab active:cursor-grabbing w-auto max-w-[200px] data-[dragging=true]:transition-none group/card"
    >
      {/* Urgency Signal - Pulsing Glow (Disable in Energy High for clarity?) No, keep it. */}
      {task.priority === 'urgent' && (
        <div className="absolute -inset-1 rounded-xl bg-red-500/20 blur-md animate-pulse" />
      )}
      
      {/* Energy Mode Overlay / Underlay */}
      {energyMode && energyLevel === 'low' && (
         <div className="absolute -inset-2 rounded-xl bg-green-500/20 blur-md transition-all duration-500" />
      )}

      <Card 
        className={cn(
          "relative flex items-center gap-3 p-4 text-xs backdrop-blur-md border hover:border-primary/50 transition-all duration-300 shadow-lg select-none",
          // Glassmorphism & Borders
          "bg-white/[0.03] border-white/10", 

          // Standard Priority Styles (only if Energy Mode OFF or Low/Medium?)
          // Let's mix them or override. User said: 
          // Low -> "Accessible" (Light border/glow)
          // High -> "Tenue/Marcado" (Opacity/Badge)
          
          !energyMode && task.priority === 'urgent' && "border-red-500/50 bg-red-900/10",
          !energyMode && task.priority === 'high' && "border-orange-500/50 bg-orange-900/10",
          
          // Energy Mode Styles
          energyMode && energyLevel === 'low' && "border-green-400/50 bg-green-900/10 shadow-[0_0_15px_-5px_rgba(74,222,128,0.3)]",
          energyMode && energyLevel === 'high' && "opacity-80 grayscale-[0.5] border-transparent bg-white/[0.01]", // 'Heavy' look

          task.status === 'done' && "opacity-50 grayscale"
        )}
        style={style ? { borderColor: 'var(--task-border)', boxShadow: '0 0 20px -10px var(--task-color)' } : undefined}
      >
        <GripVertical className="h-3 w-3 text-zinc-600 shrink-0 group-hover/card:opacity-0" />
        <div className="flex flex-col gap-1 w-full">
           <span className={cn("font-medium line-clamp-1 text-zinc-200 text-sm leading-tight", task.status === 'done' && "line-through text-zinc-500")}>
             {task.title}
           </span>
           
           <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/5">
                {/* Energy Mode Indicator */}
                {energyMode ? (
                    <div className="flex items-center gap-2 w-full">
                        <div className={cn(
                            "flex items-center gap-1 text-[10px] font-bold uppercase",
                            energyLevel === 'low' && "text-green-400",
                            energyLevel === 'medium' && "text-yellow-400",
                            energyLevel === 'high' && "text-red-400"
                        )}>
                            {
                                energyLevel === 'low' && <BatteryLow className="h-3 w-3" />
                            }
                            {
                                energyLevel === 'medium' && <BatteryMedium className="h-3 w-3" />
                            }
                            {
                                energyLevel === 'high' && <BatteryFull className="h-3 w-3" />
                            }
                            <span>{energyScore}</span>
                        </div>
                    </div>
                ) : (
                    /* Standard View: Impact / Effort */
                    <div className="flex items-center gap-2 w-full">
                       <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                           <Zap className={cn("h-3 w-3", task.impact > 70 ? "text-yellow-400 fill-yellow-400/20" : "text-zinc-500")} />
                           <span>{Math.round(task.impact)}</span>
                       </div>
                       <div className="flex items-center gap-1 text-[10px] text-zinc-400 font-medium">
                           <Clock className="h-3 w-3 text-zinc-500" />
                           <span>{Math.round(task.effort)}</span>
                       </div>
                    </div>
                )}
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
