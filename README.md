# ui-gantt-engine

Dependency-aware Gantt timeline layout calculator with topological ordering and critical-path highlighting. A TypeScript package for design systems, layouts, charts, and UI interaction that runs locally, with a test suite designed to pass completely offline.

## Problem

Gantt charts are scheduling math: dependency order, longest path, and time scaling. This engine computes all three as pure layout data for any renderer.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { layoutGantt } from 'ui-gantt-engine';

const layout = layoutGantt(tasks, { width: 900 });
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Tasks are topologically sorted with cycle/unknown-dependency detection. Critical path is the longest duration-weighted dependency chain. Bars scale dates linearly into the pixel width; rows follow topological order.

## Usage

```ts
import { criticalPath } from 'ui-gantt-engine';

console.log(criticalPath(tasks));
```

## License

Apache-2.0. See [LICENSE](LICENSE).
