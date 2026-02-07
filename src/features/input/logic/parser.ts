import { Task } from '@/types';
import { nanoid } from 'nanoid';

// Heuristic keywords for impact/effort
const HIGH_IMPACT_KEYWORDS = ['launch', 'critical', 'core', 'revenue', 'fix', 'strategy'];
const LOW_IMPACT_KEYWORDS = ['update', 'check', 'email', 'call', 'admin'];
const HIGH_EFFORT_KEYWORDS = ['build', 'rewrite', 'migration', 'database', 'integration'];
const LOW_EFFORT_KEYWORDS = ['fix typo', 'change color', 'text', 'quick'];

export function parseChaoticInput(input: string): Task[] {
  const lines = input.split('\n').filter((l) => l.trim().length > 0);

  const tasks: Task[] = lines.map((line) => {
    const text = line.trim();
    let impact = 50;
    let effort = 50;
    const lowerText = text.toLowerCase();

    // Naive Heuristics
    if (HIGH_EFFORT_KEYWORDS.some((k) => lowerText.includes(k))) effort += 30;
    if (LOW_EFFORT_KEYWORDS.some((k) => lowerText.includes(k))) effort -= 20;

    if (HIGH_IMPACT_KEYWORDS.some((k) => lowerText.includes(k))) impact += 30;
    if (LOW_IMPACT_KEYWORDS.some((k) => lowerText.includes(k))) impact -= 20;

    // Clamp
    impact = Math.max(10, Math.min(95, impact));
    effort = Math.max(10, Math.min(95, effort));

    // Random jitter & offset
    if (impact === 50) impact += Math.floor(Math.random() * 20 - 10);
    if (effort === 50) effort += Math.floor(Math.random() * 20 - 10);

    return {
      id: nanoid(),
      title: text,
      impact,
      effort,
      status: 'todo',
      priority: impact > 70 ? 'high' : 'medium',
      tags: [],
      createdAt: Date.now(),
      dependencies: [],
    };
  });

  // Second pass: Randomly assign dependencies to create a graph
  tasks.forEach((task, index) => {
    // 20% chance to depend on a previous task
    if (index > 0 && Math.random() > 0.8) {
      const parentIndex = Math.floor(Math.random() * index);
      const parentId = tasks[parentIndex].id;
      task.dependencies = [parentId];
      task.hasDependency = true;
    }
  });

  return tasks;
}
