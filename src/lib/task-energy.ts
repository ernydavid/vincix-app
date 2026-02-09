import { Task } from '@/types';

/**
 * Clamps a number between a minimum and maximum value.
 */
export function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

/**
 * Calculates the Energy Score (Cognitive Load/Fatigue) for a task.
 * Formula: (impact + effort) / 2
 * Higher score = Higher energy required.
 */
export function getTaskEnergyScore(task: Task | { impact: number; effort: number }): number {
    const { impact, effort } = task;
    // New simplified formula requested by user.
    // Average of Impact and Effort.
    const rawScore = (impact + effort) / 2;
    return Math.round(clamp(rawScore, 0, 100));
}

export type EnergyLevel = 'low' | 'medium' | 'high';

/**
 * Returns the Energy Level category based on the score.
 */
export function getTaskEnergyLevel(score: number): EnergyLevel {
    if (score <= 33) return 'low';
    if (score >= 67) return 'high';
    return 'medium';
}
