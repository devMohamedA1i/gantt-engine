import { describe, expect, it } from 'vitest';
import { criticalPath, layoutGantt, topologicalOrder } from '../src/gantt';
import type { GanttTask } from '../src/gantt';

const TASKS: GanttTask[] = [
  { id: 'design', start: '2026-01-01', end: '2026-01-04' },
  { id: 'build', start: '2026-01-04', end: '2026-01-09', dependsOn: ['design'] },
  { id: 'docs', start: '2026-01-04', end: '2026-01-06', dependsOn: ['design'] },
  { id: 'ship', start: '2026-01-09', end: '2026-01-10', dependsOn: ['build', 'docs'] },
];

describe('gantt engine', () => {
  it('topologically orders tasks', () => {
    const order = topologicalOrder(TASKS);
    expect(order.indexOf('design')).toBeLessThan(order.indexOf('build'));
    expect(order[order.length - 1]).toBe('ship');
  });

  it('finds the critical path and lays out bars', () => {
    expect(criticalPath(TASKS)).toEqual(['design', 'build', 'ship']);
    const layout = layoutGantt(TASKS, { width: 900 });
    const design = layout.bars.find((b) => b.id === 'design')!;
    expect(design.x).toBe(0);
    expect(design.critical).toBe(true);
    expect(layout.dependencies).toContainEqual({ from: 'build', to: 'ship' });
  });
});
