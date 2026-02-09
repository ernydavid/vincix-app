export type TaskStatus = 'todo' | 'in-progress' | 'done' | 'blocked';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
    id: string;
    title: string;
    description?: string;
    impact: number; // 0 to 100
    effort: number; // 0 to 100
    status: TaskStatus;
    priority: TaskPriority;
    tags: string[];
    createdAt: number;
    dueDate?: number;
    projectId?: string; // Tag-like project grouping
    hasDependency?: boolean;
    dependencies?: string[]; // Array of Task IDs this task depends on
    isBlocked?: boolean;
    zIndex?: number;
}
