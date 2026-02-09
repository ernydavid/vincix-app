import { useRef, useEffect, useState, useCallback, CSSProperties } from 'react';
import { useTaskStore } from '@/store/task-store';
import { TaskNode } from './TaskNode';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

// Helper for project colors
const getProjectColor = (projectId: string) => {
    let hash = 0;
    for (let i = 0; i < projectId.length; i++) {
        hash = projectId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    return `hsl(${hue}, 70%, 60%)`;
};

export function ImpactEffortMap() {
  const { tasks, updateTask, filters, setActiveTask } = useTaskStore(); // Access filters directly
  
  // State
  const [zoom, setZoom] = useState(1);
  
  // Refs for State (to avoid stale closures)
  const zoomRef = useRef(zoom);

  // Sync refs
  useEffect(() => { zoomRef.current = zoom; }, [zoom]);

  // Refs for Drag Logic
  const dragState = useRef<{
      type: 'TASK' | null;
      taskId?: string;
      startX: number; // Screen coords
      startY: number; // Screen coords
      startTaskImpact?: number; // 0-100
      startTaskEffort?: number; // 0-100
      // Track latest deltas for rAF
      currentClientX?: number; 
      currentClientY?: number;
      isDragging?: boolean;
      clickOffsetX?: number;
      clickOffsetY?: number;
  }>({ type: null, startX: 0, startY: 0 });

  const boardRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const rafRef = useRef<number | null>(null);
  
  // Registry Callback
  const handleRegisterNode = useCallback((id: string, el: HTMLDivElement | null) => {
      if (el) nodeRefs.current.set(id, el);
      else nodeRefs.current.delete(id);
  }, []);

  /* --- HANDLERS --- */

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 2));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5));
  const handleResetZoom = () => setZoom(1);

  /* SCHEDULER */
  const processFrame = useCallback(() => {
      const state = dragState.current;
      if (!state.type || state.type !== 'TASK' || !state.taskId || state.currentClientX === undefined || state.currentClientY === undefined) return;

      const dxScreen = state.currentClientX - state.startX;
      const dyScreen = state.currentClientY - state.startY;

      const visualDx = dxScreen / zoomRef.current;
      const visualDy = dyScreen / zoomRef.current;

      const el = nodeRefs.current.get(state.taskId);
      if (el) {
          el.style.setProperty('--dx', `${visualDx}px`);
          el.style.setProperty('--dy', `${visualDy}px`);
      }

      rafRef.current = null;
  }, []);

  /* POINTER HANDLERS */
  const handleTaskPointerDown = useCallback((e: React.PointerEvent, taskId: string, impact: number, effort: number) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return;

      // Calculate the visual center/origin of the task within the board (pixels)
      // TaskNode is positioned at: left: effort%, top: (100-impact)%
      const taskOriginX = rect.width * (effort / 100);
      const taskOriginY = rect.height * ((100 - impact) / 100);

      // Mouse position relative to board
      const mouseXInBoard = e.clientX - rect.left;
      const mouseYInBoard = e.clientY - rect.top;

      // Offset: Vector from Task Origin to Mouse (to preserve grab point)
      const clickOffsetX = mouseXInBoard - taskOriginX;
      const clickOffsetY = mouseYInBoard - taskOriginY;

      dragState.current = {
          type: 'TASK',
          taskId,
          startX: e.clientX,
          startY: e.clientY,
          startTaskImpact: impact,
          startTaskEffort: effort,
          isDragging: false,
          clickOffsetX,
          clickOffsetY
      };
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
      const state = dragState.current;
      if (state.type !== 'TASK') return;

      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      const distanceSq = dx * dx + dy * dy;

      // Threshold check: 5px radius (25px squared)
      if (!state.isDragging && distanceSq < 25) {
          return;
      }
      
      // Mark as dragging once threshold passed
      if (!state.isDragging && state.taskId) {
          state.isDragging = true;
          const el = nodeRefs.current.get(state.taskId);
          if (el) el.setAttribute('data-dragging', 'true');
      }

      state.currentClientX = e.clientX;
      state.currentClientY = e.clientY;

      if (!rafRef.current) {
          rafRef.current = requestAnimationFrame(processFrame);
      }
  };

  const onPointerUp = (e: React.PointerEvent) => {
      const state = dragState.current;
      
      if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
      }

      // ONLY execute drop logic if we were actually dragging
      if (state.type === 'TASK' && state.taskId && boardRef.current && state.isDragging) {
          const el = nodeRefs.current.get(state.taskId);
          const rect = boardRef.current.getBoundingClientRect();
          
          // Calculate target position based on Mouse Pos - Initial Offset
          // This places the Task Origin exactly where it should be relative to the mouse
          const relativeX = (e.clientX - rect.left) - (state.clickOffsetX || 0);
          const relativeY = (e.clientY - rect.top) - (state.clickOffsetY || 0);

          let newEffort = (relativeX / rect.width) * 100;
          const pctFromTop = (relativeY / rect.height) * 100;
          let newImpact = 100 - pctFromTop;

          // Clamp
          newEffort = Math.max(0, Math.min(100, newEffort));
          newImpact = Math.max(0, Math.min(100, newImpact));

          // 1. Manually update DOM to new position INSTANTLY to prevent snap-back
          // We disable transition temporarily so it jumps to new "base" pos without animating from old.
          if (el) {
              el.style.transition = 'none'; 
              el.style.left = `${newEffort}%`;
              el.style.top = `${100 - newImpact}%`;
              el.style.setProperty('--dx', '0px');
              el.style.setProperty('--dy', '0px');
              el.setAttribute('data-dragging', 'false');
          }

          // 2. Schedule React Update
          updateTask(state.taskId, { 
              effort: newEffort,
              impact: newImpact
          });
      }

      // Cleanup
      if (state.type === 'TASK' && state.taskId) {
           const el = nodeRefs.current.get(state.taskId);
           if (el) {
               // Ensure cleanup if we didn't drag (click case)
               el.setAttribute('data-dragging', 'false');
               el.style.removeProperty('--dx');
               el.style.removeProperty('--dy');
           }
      }

      // Close panel if background click (no task interaction started, not dragging, not a button)
      // IMPORTANT: Ignore pointerleave events (which trigger this handler) to avoid closing when moving to sidebar/header/panels
      if (e.type === 'pointerup' && !state.type && !state.isDragging) {
           const target = e.target as HTMLElement;
           if (!target.closest('button')) {
               setActiveTask(null);
           }
      }

      dragState.current = { type: null, startX:0, startY:0 };
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
  };

  /* WHEEL ZOOM */
  useEffect(() => {
      const handleWheel = (e: WheelEvent) => {
          if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              const scaleDelta = -e.deltaY * 0.001; 
              setZoom(z => Math.max(0.2, Math.min(5, z + scaleDelta)));
          }
      };
      const el = boardRef.current?.parentElement; 
      if (el) el.addEventListener('wheel', handleWheel, { passive: false });
      return () => { if(el) el.removeEventListener('wheel', handleWheel); };
  }, []);


  return (
    <div className="relative h-full w-full flex items-center justify-center overflow-hidden bg-[#09090b] select-none"
         onPointerMove={onPointerMove}
         onPointerUp={onPointerUp}
         onPointerLeave={onPointerUp}
    > 
    
    {/* Background Grid */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.3] rounded-[40px] overflow-hidden"
            style={{
              backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
              maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
              WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)'
            }}
          />

          {/* Crosshairs */}
          <div className="absolute left-1/2 top-4 bottom-4 w-px bg-white/5 mx-auto border-l border-dashed border-white/5" />
          <div className="absolute top-1/2 left-4 right-4 h-px bg-white/5 my-auto border-t border-dashed border-white/5" />

          {/* Quadrant Labels */}
          <div className="absolute top-8 right-8 text-foreground font-black text-6xl opacity-[0.02] pointer-events-none select-none">Q1</div>
          <div className="absolute top-8 left-8 text-foreground font-black text-6xl opacity-[0.02] pointer-events-none select-none">Q2</div>
          <div className="absolute bottom-8 left-8 text-foreground font-black text-6xl opacity-[0.02] pointer-events-none select-none">Q3</div>
          <div className="absolute bottom-8 right-8 text-foreground font-black text-6xl opacity-[0.02] pointer-events-none select-none">Q4</div>
      
      {/* Zoom Controls - Lowered Z-Index to stay below TaskDetailPanel (z-40) */}
      <div className="absolute bottom-4 right-4 z-30 flex items-center gap-4 bg-background/80 backdrop-blur-md p-2 rounded-full border border-border shadow-2xl">
         <button onClick={handleZoomOut} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"><ZoomOut className="h-4 w-4" /></button>
         <span className="text-sm font-medium w-12 text-center select-none font-mono">{Math.round(zoom * 100)}%</span>
         <button onClick={handleZoomIn} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"><ZoomIn className="h-4 w-4" /></button>
         <div className="w-px h-4 bg-border mx-1" />
         <button onClick={handleResetZoom} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"><RotateCcw className="h-3 w-3" /></button>
      </div>

      {/* RESPONSIVE BOARD WRAPPER */}
      <div 
         ref={boardRef}
         className="relative w-full aspect-[16/10] max-w-7xl max-h-[85%] transition-transform duration-200 ease-out will-change-transform"
         style={{ transform: `scale(${zoom})` }}
      >
          {/* Connecting Lines Layer - Re-enabled and Fixed */}
          <svg className="absolute inset-0 pointer-events-none overflow-visible w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {(() => {
                // Ensure we use the latest filters from store
                if (filters?.groupBy !== 'project') return null;

                const projectGroups: Record<string, typeof tasks> = {};
                tasks.forEach(t => {
                    if (t.projectId) {
                        if (!projectGroups[t.projectId]) projectGroups[t.projectId] = [];
                        projectGroups[t.projectId].push(t);
                    }
                });

                return Object.entries(projectGroups).map(([projectId, groupTasks]) => {
                    if (groupTasks.length < 2) return null;
                    const sorted = [...groupTasks].sort((a, b) => a.effort - b.effort);
                    
                    const color = getProjectColor(projectId);

                    return (
                        <g key={projectId}>
                            {sorted.map((t, i) => {
                                if (i === 0) return null;
                                const prev = sorted[i-1];
                                
                                // Coordinates in percentage (0-100)
                                const x1 = prev.effort;
                                const y1 = 100 - prev.impact;
                                const x2 = t.effort;
                                const y2 = 100 - t.impact;

                                const cx1 = x1 + (x2 - x1) * 0.5;
                                const cy1 = y1;
                                const cx2 = x1 + (x2 - x1) * 0.5;
                                const cy2 = y2;
                                
                                const d = `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;

                                return (
                                    <path 
                                        key={`${prev.id}-${t.id}`}
                                        d={d}
                                        stroke={color}
                                        strokeWidth="0.3" 
                                        fill="none"
                                        strokeOpacity="0.5"
                                        strokeDasharray="1,1"
                                        vectorEffect="non-scaling-stroke" 
                                    />
                                );
                            })}
                        </g>
                    );
                });
            })()}
          </svg>
          
          {/* Tasks Container with Padding to prevent overflow at 100/100 */}
          {/* We use an inner wrapper with slight padding/inset so tasks at 0% or 100% don't clip outside */}
          <div className="absolute inset-0">
             {tasks.map(task => {
                const isProjectView = filters?.groupBy === 'project';
                const projectColor = isProjectView && task.projectId ? getProjectColor(task.projectId) : undefined;

                return (
                  <TaskNode 
                      key={task.id} 
                      task={task} 
                      // Pass color as style variable since TaskNode likely consumes it or we can adjust TaskNode next
                      style={projectColor ? { '--task-color': projectColor, '--task-border': projectColor } as CSSProperties : undefined}
                      onPointerDown={(e) => handleTaskPointerDown(e, task.id, task.impact, task.effort)}
                      onRegister={handleRegisterNode}
                  />
                );
             })}
          </div>
      </div>
    </div>
  );
}
