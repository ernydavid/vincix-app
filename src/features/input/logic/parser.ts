import { Task, TaskPriority } from '@/types';
import { nanoid } from 'nanoid';

// --- Types & Constants ---

type Domain = 'webdev' | 'logistics' | 'finance' | 'general';

interface Signal {
  // Regex for fuzzy matching (whole word or phrase)
  pattern: RegExp;
  // Impact modifier (+/-)
  impact?: number;
  // Effort modifier (+/-)
  effort?: number;
  // Urgency boost (helps decide priority)
  urgencyBox?: number;
  // Helper to boost domain score
  domain?: Domain;
  // Tag to auto-apply if matched
  tag?: string;
}

// Reusable regex parts
const BOUNDARY = '\\b'; // Word boundary

// --- Signals Database (Bilingual ES/EN) ---

const SIGNALS: Signal[] = [
  // --- Web Development ---
  { pattern: /deploy|desplegar|release|lanzamiento|production|produccion|main branch|master/i, impact: 25, effort: 10, urgencyBox: 20, domain: 'webdev', tag: 'devops' },
  { pattern: /bug|fix|error|crash|falla|roto|broken|hotfix|parche/i, impact: 15, effort: 10, urgencyBox: 30, domain: 'webdev', tag: 'bug' },
  { pattern: /api|endpoint|swagger|graphql|rest|backend|server|servidor|database|bd|schema/i, impact: 10, effort: 20, domain: 'webdev', tag: 'backend' },
  { pattern: /css|style|estilo|ui|ux|frontend|react|component|diseño|design|mobile|responsive/i, impact: 10, effort: 15, domain: 'webdev', tag: 'frontend' },
  { pattern: /test|qa|unit|e2e|coverage|pruebas|calidad/i, impact: 5, effort: 15, domain: 'webdev', tag: 'qa' },
  { pattern: /refactor|rewrite|reescribir|migrat|migracion|legacy/i, impact: 5, effort: 35, domain: 'webdev', tag: 'maintenance' },
  { pattern: /typo|color|text|texto|copy|copywriting/i, impact: -10, effort: -20, domain: 'webdev', tag: 'content' },

  // --- Logistics / Operations ---
  { pattern: /customs|aduanas|arancel|import|export|tax|impuesto/i, impact: 30, effort: 20, urgencyBox: 25, domain: 'logistics', tag: 'aduanas' },
  { pattern: /stock|inventory|inventario|bodega|warehouse|sku|pallet/i, impact: 20, effort: 15, domain: 'logistics', tag: 'warehouse' },
  { pattern: /shipment|envio|carga|freight|transport|transporte|fleet|flota|track|rastreo/i, impact: 25, effort: 20, domain: 'logistics', tag: 'shipping' },
  { pattern: /manifest|manifiesto|bol|bill of lading|guia/i, impact: 20, effort: 10, domain: 'logistics', tag: 'docs' },
  { pattern: /cold chain|cadena frio|temperature|temperatura|perishable|perecedero/i, impact: 40, effort: 15, urgencyBox: 40, domain: 'logistics', tag: 'critical' },

  // --- Finance / Admin ---
  { pattern: /payroll|nomina|salary|salario|pago|payment|payslip/i, impact: 35, effort: 15, urgencyBox: 35, domain: 'finance', tag: 'payroll' },
  { pattern: /tax|impuesto|declaracion|sri|irs|vat|iva|retention|retencion/i, impact: 35, effort: 25, urgencyBox: 30, domain: 'finance', tag: 'tax' },
  { pattern: /balance|conciliation|conciliacion|bank|banco|account|cuenta|audit|auditoria/i, impact: 20, effort: 25, domain: 'finance', tag: 'accounting' },
  { pattern: /invoice|bill|factura|cobro|collection|cartera/i, impact: 25, effort: 10, urgencyBox: 15, domain: 'finance', tag: 'billing' },
  { pattern: /budget|presupuesto|forecast|proyeccion|cost|costo/i, impact: 20, effort: 20, domain: 'finance', tag: 'planning' },

  // --- General / Modifiers ---
  { pattern: /urgent|urgente|asap|now|ahora|quick|rapido/i, impact: 0, effort: -5, urgencyBox: 40, tag: 'urgent' },
  { pattern: /critical|critico|blocker|bloqueante/i, impact: 30, effort: 5, urgencyBox: 40, tag: 'blocker' },
  { pattern: /meeting|reunion|call|llamada|sync/i, impact: 5, effort: 5, domain: 'general', tag: 'meeting' },
  { pattern: /email|correo|mail/i, impact: 0, effort: 5, domain: 'general', tag: 'comms' },
  { pattern: /review|revisar|check|verificar/i, impact: 5, effort: 10 },
  { pattern: /update|actualizar/i, impact: 5, effort: 10 },
];

/**
 * Normalizes text: lowercase, remove accents.
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * Deterministic Hash (djb2) to create a seed from string + index.
 */
function getPseudoRandomSeed(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  return hash;
}

/**
 * Seeded Random Generator (0-1).
 */
function seededRandom(seed: number): number {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

// --- Main Parser ---

export function parseChaoticInput(input: string): Task[] {
  // 1. Tokenize Input
  const lines = input.split('\n').filter((l) => l.trim().length > 0);

  const tasks: Task[] = lines.map((line, index) => {
    const originalText = line.trim();
    const normalized = normalizeText(originalText);
    
    // 2. Base Scores
    let baseImpact = 50;
    let baseEffort = 50;
    let urgencyScore = 0;
    const detectedTags = new Set<string>();
    const domainScores: Record<string, number> = { webdev: 0, logistics: 0, finance: 0, general: 0 };

    // 3. Match Signals
    SIGNALS.forEach((signal) => {
      if (signal.pattern.test(normalized)) {
        if (signal.impact) baseImpact += signal.impact;
        if (signal.effort) baseEffort += signal.effort;
        if (signal.urgencyBox) urgencyScore += signal.urgencyBox;
        if (signal.domain) domainScores[signal.domain] += 1;
        if (signal.tag) detectedTags.add(signal.tag);
      }
    });

    // 4. Determine Primary Domain
    let primaryDomain: Domain = 'general';
    let maxDomainScore = 0;
    (Object.keys(domainScores) as Domain[]).forEach((d) => {
      if (domainScores[d] > maxDomainScore) {
        maxDomainScore = domainScores[d];
        primaryDomain = d;
      }
    });
    
    // Add domain tag if specific
    if (primaryDomain !== 'general') {
       detectedTags.add(primaryDomain);
    }

    // 5. Apply Deterministic Jitter
    // Using simple hash of text + index to guarantee same position for same list item
    const seed = getPseudoRandomSeed(normalized + index);
    
    const jitterRange = 5; 
    const impactJitter = Math.floor(seededRandom(seed) * (jitterRange * 2 + 1)) - jitterRange;
    const effortJitter = Math.floor(seededRandom(seed + 1) * (jitterRange * 2 + 1)) - jitterRange;

    // eslint-disable-next-line prefer-const
    let finalImpact = Math.max(10, Math.min(95, baseImpact + impactJitter));
    // eslint-disable-next-line prefer-const
    let finalEffort = Math.max(10, Math.min(95, baseEffort + effortJitter));

    // 6. Calculate Priority
    // Heuristic mapping of impact/urgency to TaskPriority
    let priority: TaskPriority = 'medium';
    const totalUrgency = finalImpact + urgencyScore;

    if (totalUrgency > 130) priority = 'urgent';
    else if (totalUrgency > 100) priority = 'high';
    else if (totalUrgency < 60) priority = 'low';

    return {
      id: nanoid(),
      title: originalText,
      impact: finalImpact,
      effort: finalEffort,
      status: 'todo',
      priority,
      tags: Array.from(detectedTags),
      createdAt: Date.now(),
      dependencies: [],
      // hasDependency will be added in second pass if needed
    };
  });

  // 7. Second Pass: Deterministic Dependencies
  // Connect tasks to create a "story" or logical flow, but consistently.
  tasks.forEach((task, index) => {
    // Determine if this task SHOULD have a dependency based on its own hash
    // using a unique seed offset for dependency check
    const depSeed = getPseudoRandomSeed(task.title + "dep" + index);
    const rand = seededRandom(depSeed);

    // ~20% chance to link to a previous task (if one exists)
    if (index > 0 && rand > 0.8) {
      // Pick a parent deterministically from 0 to index-1
      const parentOffset = Math.floor(seededRandom(depSeed + 1) * index);
      const parentId = tasks[parentOffset].id;
      
      task.dependencies = [parentId];
      task.hasDependency = true;
    }
  });

  return tasks;
}
