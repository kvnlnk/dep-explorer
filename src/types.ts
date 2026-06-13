export interface Vulnerability {
  severity: 'low' | 'medium' | 'high' | 'critical';
  advisory?: string;
}

export interface DepNode {
  id: string;
  label: string;
  version: string;
  type: 'prod' | 'dev';
  transitive: boolean;
  vulnerability?: Vulnerability;
  depth: number;
  // D3 force simulation properties
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
  vx?: number;
  vy?: number;
  index?: number;
}

export interface DepEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: DepNode[];
  edges: DepEdge[];
}

export interface PackageJson {
  name?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}
