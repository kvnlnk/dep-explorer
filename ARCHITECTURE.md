# dep-explorer — Architecture

## Tech Stack
- **Build**: Vite (React + TypeScript template)
- **Framework**: React 18 with hooks
- **Graph Rendering**: D3.js force simulation + raw SVG rendering (lightweight, no wrapper lib)
- **Styling**: CSS modules / inline styles — dark theme, no CSS framework needed
- **No routing** — single page app

## Data Flow
1. User pastes package.json text OR provides a GitHub raw URL
2. App parses JSON → extracts `dependencies` and `devDependencies`
3. Builds a graph data structure:
   - Nodes: each package name → { id, label, version, type, transitive, vulnerability }
   - Edges: from root → direct dep, or from direct dep → sub-dep (inferred)
4. D3 force simulation runs with nodes + edges
5. SVG renders the graph with zoom/pan/drag interactivity
6. On node click: detail panel shows version, type, transitive deps, mock vuln badge

## Component Tree
```
App
├── Header (title, description)
├── InputPanel
│   ├── TextArea (paste package.json)
│   ├── URLInput (fetch from GitHub raw)
│   └── ParseButton
├── GraphPanel
│   ├── GraphSVG (D3 force-directed)
│   │   ├── Node elements (circles + labels)
│   │   └── Link elements (lines)
│   └── Controls (zoom reset, legend)
└── DetailPanel (sidebar or modal on node click)
```

## Graph Data Model
```typescript
interface DepNode {
  id: string;          // package name
  label: string;       // display name
  version: string;
  type: 'prod' | 'dev';
  transitive: boolean;
  vulnerability?: { severity: 'low' | 'medium' | 'high' | 'critical' };
  depth: number;
}

interface DepEdge {
  source: string;
  target: string;
}

interface GraphData {
  nodes: DepNode[];
  edges: DepEdge[];
}
```

## Mock Vulnerability Data
Hardcoded map of known-vulnerable packages for demo:
- `lodash` → critical (prototype pollution)
- `axios` → high (SSRF)
- `minimist` → high (prototype pollution)
- `node-fetch` → medium
- `yargs-parser` → medium
- `shelljs` → medium
- `debug` → low
- `tough-cookie` → medium
