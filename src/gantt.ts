export interface GanttTask {
  id: string;
  start: string;
  end: string;
  dependsOn?: string[];
}

export interface GanttBar {
  id: string;
  row: number;
  x: number;
  width: number;
  start: string;
  end: string;
  critical: boolean;
}

const DAY_MS = 86400000;

function parseDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y!, m! - 1, d!) / DAY_MS);
}

export function topologicalOrder(tasks: GanttTask[]): string[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const state = new Map<string, number>();
  const order: string[] = [];
  const visit = (id: string): void => {
    const mark = state.get(id) ?? 0;
    if (mark === 2) return;
    if (mark === 1) throw new Error(`cycle involving ${id}`);
    state.set(id, 1);
    for (const dep of byId.get(id)?.dependsOn ?? []) {
      if (!byId.has(dep)) throw new Error(`unknown dependency ${dep}`);
      visit(dep);
    }
    state.set(id, 2);
    order.push(id);
  };
  for (const task of tasks) visit(task.id);
  return order;
}

export function criticalPath(tasks: GanttTask[]): string[] {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const order = topologicalOrder(tasks);
  const duration = new Map<string, number>();
  const best = new Map<string, number>();
  const prev = new Map<string, string | null>();
  for (const id of order) {
    const task = byId.get(id)!;
    duration.set(id, Math.max(1, parseDay(task.end) - parseDay(task.start)));
    let bestPrev: string | null = null;
    let bestValue = 0;
    for (const dep of task.dependsOn ?? []) {
      const value = best.get(dep) ?? 0;
      if (value > bestValue) {
        bestValue = value;
        bestPrev = dep;
      }
    }
    prev.set(id, bestPrev);
    best.set(id, bestValue + (duration.get(id) ?? 0));
  }
  let endId: string | null = null;
  let endValue = -1;
  for (const id of order) {
    if ((best.get(id) ?? 0) > endValue) {
      endValue = best.get(id) ?? 0;
      endId = id;
    }
  }
  const path: string[] = [];
  let current = endId;
  while (current) {
    path.unshift(current);
    current = prev.get(current) ?? null;
  }
  return path;
}

export function layoutGantt(
  tasks: GanttTask[],
  opts: { width?: number; rowHeight?: number; minDay?: string; maxDay?: string } = {},
): { bars: GanttBar[]; rows: number; criticalPath: string[]; dependencies: Array<{ from: string; to: string }> } {
  const width = opts.width ?? 800;
  const order = topologicalOrder(tasks);
  const critical = new Set(criticalPath(tasks));
  const allDays = tasks.flatMap((t) => [parseDay(t.start), parseDay(t.end)]);
  const domainStart = opts.minDay ? parseDay(opts.minDay) : Math.min(...allDays);
  const domainEnd = opts.maxDay ? parseDay(opts.maxDay) : Math.max(...allDays);
  const span = Math.max(1, domainEnd - domainStart);
  const rowOf = new Map<string, number>();
  order.forEach((id, i) => rowOf.set(id, i));
  const bars = tasks.map((task) => ({
    id: task.id,
    row: rowOf.get(task.id) ?? 0,
    x: Math.round(((parseDay(task.start) - domainStart) / span) * width),
    width: Math.max(1, Math.round(((parseDay(task.end) - parseDay(task.start)) / span) * width)),
    start: task.start,
    end: task.end,
    critical: critical.has(task.id),
  }));
  const dependencies = tasks.flatMap((t) =>
    (t.dependsOn ?? []).map((dep) => ({ from: dep, to: t.id })),
  );
  return { bars, rows: tasks.length, criticalPath: [...critical], dependencies };
}
