import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useTaskStore } from '@/store/task-store';
import { TaskNode } from './TaskNode';
import { cn } from '@/lib/utils';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

// Configuration
const BOARD_WIDTH = 1600;
const BOARD_HEIGHT = 1000;

// World Dimensions based on assumed screen sizes, but we'll pick a safe large default for "Infinite" feel
// User requested specific breakpoints, but for simplicity in logic (and since it's "infinite"), 
// we can make the world massive enough that edges are rarely reached, 
// OR dynamically set it. Let's use the Desktop requested size as base.
const WORLD_WIDTH = 8000;
const WORLD_HEIGHT = 5000;

export function ImpactEffortMap() {
  const { tasks, updateTask } = useTaskStore();
  
  // State
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 }); // World Translation
  const [isPanning, setIsPanning] = useState(false); // UI State only
  
  // Refs for State (to avoid stale closures in Event Listeners/rAF)
  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const isPanningRef = useRef(false);

  // Sync refs
  useEffect(() => { zoomRef.current = zoom; }, [zoom]);
  useEffect(() => { panRef.current = pan; }, [pan]);

  // Refs for logic (avoid re-renders)
  const dragState = useRef<{
      type: 'PAN' | 'TASK' | null;
      taskId?: string;
      startX: number; // Screen coords
      startY: number; // Screen coords
      startPan?: { x: number, y: number }; // For Pan
      startTaskImpact?: number; // For Task
      startTaskEffort?: number; // For Task
      // Track latest deltas for rAF
      currentDx?: number; 
      currentDy?: number;
      currentClientX?: number; 
      currentClientY?: number;
  }>({ type: null, startX: 0, startY: 0 });

  const viewportRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const rafRef = useRef<number | null>(null);
  
  // Registry Callback
  const handleRegisterNode = useCallback((id: string, el: HTMLDivElement | null) => {
      if (el) nodeRefs.current.set(id, el);
      else nodeRefs.current.delete(id);
  }, []);

  // Center Board in World
  const boardOffset = useMemo(() => ({
      x: (WORLD_WIDTH - BOARD_WIDTH) / 2,
      y: (WORLD_HEIGHT - BOARD_HEIGHT) / 2
  }), []);

  // Initial Centering (Run once)
  useEffect(() => {
     if (viewportRef.current) {
         const cr = viewportRef.current.getBoundingClientRect();
         // Center of Board matches Center of Viewport
         // World Pos = (ViewportCenter - BoardCenterInWorld) * Scale? 
         // Actually: Translate World so Board Center is at Viewport Center.
         // Board Center relative to World Origin = boardOffset.x + BOARD_W/2
         const boardCenterX = boardOffset.x + BOARD_WIDTH / 2;
         const boardCenterY = boardOffset.y + BOARD_HEIGHT / 2;
         
         const initialPanX = (cr.width / 2) - boardCenterX;
         const initialPanY = (cr.height / 2) - boardCenterY;
         
         setPan({ x: initialPanX, y: initialPanY });
     }
     // Only run once on mount to center
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --- HANDLERS --- */

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 5));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.2));
  const handleResetZoom = () => {
    if (viewportRef.current) {
         const cr = viewportRef.current.getBoundingClientRect();
         const boardCenterX = boardOffset.x + BOARD_WIDTH / 2;
         const boardCenterY = boardOffset.y + BOARD_HEIGHT / 2;
         setZoom(1);
         setPan({ x: (cr.width/2) - boardCenterX, y: (cr.height/2) - boardCenterY });
    }
  };

  /* Ctrl/Space Tracking */
  const [keys, setKeys] = useState({ ctrl: false, space: false });
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
        if (e.key === 'Control' || e.key === 'Meta') setKeys(p => ({ ...p, ctrl: true }));
        if (e.key === ' ') setKeys(p => ({ ...p, space: true }));
    };
    const up = (e: KeyboardEvent) => {
        if (e.key === 'Control' || e.key === 'Meta') setKeys(p => ({ ...p, ctrl: false }));
        if (e.key === ' ') setKeys(p => ({ ...p, space: false }));
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, []);

  /* SCHEDULER */
  const processFrame = useCallback(() => {
      const state = dragState.current;
      if (!state.type) return;

      if (state.type === 'PAN' && state.currentDx !== undefined && state.currentDy !== undefined && state.startPan) {
          // Pan Update (React State)
          setPan({
              x: state.startPan.x + state.currentDx,
              y: state.startPan.y + state.currentDy
          });
      }
      else if (state.type === 'TASK' && state.taskId && state.currentClientX !== undefined && state.currentClientY !== undefined) {
          // Task Update (Direct DOM)
          const zoom = zoomRef.current;
          const dxScreen = state.currentClientX - state.startX;
          const dyScreen = state.currentClientY - state.startY;

          const dxWorld = dxScreen / zoom;
          const dyWorld = dyScreen / zoom;

          const el = nodeRefs.current.get(state.taskId);
          if (el) {
              el.style.setProperty('--dx', `${dxWorld}px`);
              el.style.setProperty('--dy', `${dyWorld}px`);
          }
      }

      rafRef.current = null;
  }, []);

  /* POINTER HANDLERS (Centralized) */
  const onPointerDown = (e: React.PointerEvent) => {
      // Check if we clicked a Task
      // TaskNode will call stopPropagation/capture if it handles it? 
      // Ideally, TaskNode passes the event UP or we identify target.
      // But standard way: TaskNode has its own handler that sets specific state.
      // Here we handle Background / Pan.
      
      if (e.button === 1 || keys.ctrl || keys.space) {
          e.preventDefault();
          dragState.current = {
              type: 'PAN',
              startX: e.clientX,
              startY: e.clientY,
              startPan: { ...panRef.current },
              currentDx: 0,
              currentDy: 0
          };
          e.currentTarget.setPointerCapture(e.pointerId);
          setIsPanning(true);
          isPanningRef.current = true;
      }
  };

  const handleTaskPointerDown = useCallback((e: React.PointerEvent, taskId: string, impact: number, effort: number) => {
      e.stopPropagation(); // Don't trigger Pan
      e.currentTarget.setPointerCapture(e.pointerId); // Capture on TaskNode
      
      dragState.current = {
          type: 'TASK',
          taskId,
          startX: e.clientX,
          startY: e.clientY,
          startTaskImpact: impact,
          startTaskEffort: effort
      };
      // Note: We don't set a state here to avoid re-render.

      // Set Dragging Flag on DOM
      const el = nodeRefs.current.get(taskId);
      if (el) {
          el.setAttribute('data-dragging', 'true');
      }
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
      const state = dragState.current;
      if (!state.type) return;

      if (state.type === 'PAN') {
           state.currentDx = e.clientX - state.startX;
           state.currentDy = e.clientY - state.startY;
      } else if (state.type === 'TASK') {
           state.currentClientX = e.clientX;
           state.currentClientY = e.clientY;
      }

      // Schedule Frame if not running
      if (!rafRef.current) {
          rafRef.current = requestAnimationFrame(processFrame);
      }
  };

  const onPointerUp = (e: React.PointerEvent) => {
      const state = dragState.current;
      
      // Cancel pending frames
      if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
      }

      if (state.type === 'TASK' && state.taskId) {
          const el = nodeRefs.current.get(state.taskId);
          
          // Commit the change
          const zoom = zoomRef.current;
          const dxScreen = e.clientX - state.startX;
          const dyScreen = e.clientY - state.startY;
          const dxWorld = dxScreen / zoom;
          const dyWorld = dyScreen / zoom;

          // Calculate new percentages
          const dEffort = (dxWorld / BOARD_WIDTH) * 100;
          const dImpact = (dyWorld / BOARD_HEIGHT) * 100; // dy moves TOP down (positive)

          if (state.startTaskEffort !== undefined && state.startTaskImpact !== undefined) {
              const newEffort = Math.max(0, Math.min(100, state.startTaskEffort + dEffort));
              // Impact is 0 at bottom, 100 at top. 
              // Top position = (100 - Impact)%.
              // Moving mouse DOWN (dy > 0) increases Top%, which decreases Impact.
              // So newImpact = start - dImpact? 
              // Let's verify: 
              //   Start Impact 100 (Top=0). Move Down 10% height. Top becomes 10%. Impact becomes 90.
              //   dyWorld positive (down). dImpact positive. 
              //   100 - 10 = 90. Correct.
              const newImpact = Math.max(0, Math.min(100, state.startTaskImpact - dImpact)); // Inverted Y

              updateTask(state.taskId, { 
                  effort: newEffort,
                  impact: newImpact
              });
          }
          
          // Reset DOM state
          if (el) {
              el.style.setProperty('--dx', '0px');
              el.style.setProperty('--dy', '0px');
              el.setAttribute('data-dragging', 'false');
          }
      }
      else if (state.type === 'PAN') {
          setIsPanning(false);
          isPanningRef.current = false;
      }

      dragState.current = { type: null, startX:0, startY:0 };
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
  };

  /* WHEEL ZOOM */
  useEffect(() => {
      const handleWheel = (e: WheelEvent) => {
          if (e.ctrlKey || e.metaKey) e.preventDefault();
      };
      const el = viewportRef.current;
      if (el) el.addEventListener('wheel', handleWheel, { passive: false });
      return () => { if(el) el.removeEventListener('wheel', handleWheel); };
  }, []);

  const onWheel = (e: React.WheelEvent) => {
      const zoom = zoomRef.current;
      const pan = panRef.current;

      if (e.ctrlKey || e.metaKey) {
          // Zoom to Point
          const rect = viewportRef.current?.getBoundingClientRect();
          if (!rect) return;

          const mouseX = e.clientX - rect.left;
          const mouseY = e.clientY - rect.top;

          // World Point under Cursor before Zoom
          // mouse = pan + worldPos * zoom
          // worldPos = (mouse - pan) / zoom
          const worldX = (mouseX - pan.x) / zoom;
          const worldY = (mouseY - pan.y) / zoom;

          const scaleDelta = -e.deltaY * 0.002;
          const newZoom = Math.max(0.1, Math.min(10, zoom * (1 + scaleDelta))); // Increased range

          // Calculate New Pan to keep worldPos stationary
          // mouse = newPan + worldPos * newZoom
          // newPan = mouse - worldPos * newZoom
          const newPanX = mouseX - (worldX * newZoom);
          const newPanY = mouseY - (worldY * newZoom);

          setZoom(newZoom);
          setPan({ x: newPanX, y: newPanY });
      } else {
          // Standard Pan
          setPan(p => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
      }
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl border border-white/5 bg-[#09090b] shadow-2xl flex flex-col"> 
      
      {/* HUD: Tooltip/Controls - Fixed to Viewport */}
      <div className={cn(
          "absolute top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none transition-all duration-300 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md shadow-lg flex items-center gap-2",
          (keys.ctrl || keys.space) ? "bg-primary/20 border-primary/50 text-white" : "bg-black/40 text-zinc-500 opacity-60"
      )}>
          <span className={cn("text-xs font-medium font-mono uppercase tracking-wider", (keys.ctrl || keys.space) && "animate-pulse")}>
              {(keys.ctrl || keys.space) ? "Pan Mode Active" : "Ctrl / Space + Drag to Pan"}
          </span>
      </div>

      <div className="absolute bottom-8 right-8 z-20 flex items-center gap-4 bg-background/80 backdrop-blur-md p-2 rounded-full border border-border shadow-2xl">
         <button onClick={handleZoomOut} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"><ZoomOut className="h-4 w-4" /></button>
         <span className="text-sm font-medium w-12 text-center select-none font-mono">{Math.round(zoom * 100)}%</span>
         <button onClick={handleZoomIn} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"><ZoomIn className="h-4 w-4" /></button>
         <div className="w-px h-4 bg-border mx-1" />
         <button onClick={handleResetZoom} className="p-2 hover:bg-muted rounded-full text-muted-foreground transition-colors"><RotateCcw className="h-3 w-3" /></button>
      </div>

      {/* VIEWPORT */}
      <div 
        ref={viewportRef}
        className={cn("w-full h-full relative overflow-hidden bg-[#09090b] cursor-default",
           (keys.ctrl || keys.space) ? "cursor-grab" : "",
           isPanning ? "cursor-grabbing" : ""
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
      >
          {/* Sticky UI (Axis) */}
          <div className="absolute top-8 right-8 text-foreground font-black text-9xl opacity-[0.02] pointer-events-none select-none z-0">Q1</div>
          <div className="absolute top-8 left-8 text-foreground font-black text-9xl opacity-[0.02] pointer-events-none select-none z-0">Q2</div>
          <div className="absolute bottom-8 left-8 text-foreground font-black text-9xl opacity-[0.02] pointer-events-none select-none z-0">Q3</div>
          <div className="absolute bottom-8 right-8 text-foreground font-black text-9xl opacity-[0.02] pointer-events-none select-none z-0">Q4</div>

          {/* WORLD */}
          <div 
             className="absolute origin-top-left will-change-transform"
             style={{ 
                 width: WORLD_WIDTH,
                 height: WORLD_HEIGHT,
                 transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`
             }}
          >
              {/* Aesthetic Grid on World - Dotted & Vignette */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.3]"
                style={{
                  // Elegant dot pattern
                  backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)`,
                  backgroundSize: '40px 40px',
                  // Fade out towards edges of the world for vignette effect
                  maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
                  WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)'
                }}
              />

              {/* BOARD (Centered in World) */}
              <div 
                className="absolute transition-all duration-300"
                style={{ 
                    width: BOARD_WIDTH, 
                    height: BOARD_HEIGHT,
                    left: boardOffset.x,
                    top: boardOffset.y,
                    // Subtle integration: Minimal visual box, mostly defined by content and subtle shadow
                    background: 'rgba(255,255,255,0.003)',
                    // boxShadow: '0 0 150px -50px rgba(0,0,0,0.5)',
                    borderRadius: '40px'
                    // No hard border, maybe just a very subtle one
                    // border: '1px solid rgba(255,255,255,0.02)' 
                }}
              >
                  {/* Subtle Crosshairs */}
                  <div className="absolute left-1/2 top-4 bottom-4 w-px bg-white/5 mx-auto border-l border-dashed border-white/5" />
                  <div className="absolute top-1/2 left-4 right-4 h-px bg-white/5 my-auto border-t border-dashed border-white/5" />

                  {/* Tasks */}
                  {tasks.map(task => (
                      <TaskNode 
                        key={task.id} 
                        task={task} 
                        onPointerDown={(e) => handleTaskPointerDown(e, task.id, task.impact, task.effort)}
                        onRegister={handleRegisterNode}
                      />
                  ))}
              </div>
          </div>
      </div>
    </div>
  );
}
