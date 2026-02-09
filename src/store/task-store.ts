import { create } from 'zustand';
import { Task } from '@/types';

interface TaskState {
    tasks: Task[];
    addTask: (task: Task) => void;
    updateTask: (id: string, updates: Partial<Task>) => void;
    removeTask: (id: string) => void;
    setTasks: (tasks: Task[]) => void;
    // UI State
    isInputOpen: boolean;
    setInputOpen: (open: boolean) => void;
    filters: Record<string, any>;
    setFilter: (key: string, value: any) => void;
    
    activeTaskId: string | null;
    setActiveTask: (id: string | null) => void;
    bringToFront: (id: string) => void;
    
    energyMode: boolean;
    toggleEnergyMode: () => void;
}

export const useTaskStore = create<TaskState>((set) => ({
    tasks: [],
    addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
    updateTask: (id, updates) =>
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
    removeTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id), activeTaskId: state.activeTaskId === id ? null : state.activeTaskId })),
    setTasks: (tasks) => set({ tasks }),
    isInputOpen: true, // Start open for onboarding feel
    setInputOpen: (open) => set({ isInputOpen: open }),
    filters: {},
    setFilter: (key, value) => set((state) => ({ filters: { ...state.filters, [key]: value } })),
    
    activeTaskId: null,
    setActiveTask: (id) => set({ activeTaskId: id }),
    bringToFront: (id) => set((state) => {
        const maxZ = Math.max(...state.tasks.map(t => t.zIndex || 0), 0);
        return {
            tasks: state.tasks.map(t => t.id === id ? { ...t, zIndex: maxZ + 1 } : t)
        };
    }),

    // Energy Mode
    energyMode: false,
    toggleEnergyMode: () => set((state) => ({ energyMode: !state.energyMode })),
}));
