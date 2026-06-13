import type { DepNode, DepEdge, GraphData, PackageJson } from './types';
import { getVulnerability, getKnownTransitive } from './vulnerabilities';

function cleanVersion(version: string): string {
  return version.replace(/^[\^~]/, '');
}

interface NodeMap {
  [id: string]: DepNode;
}

interface EdgeSet {
  [key: string]: boolean;
}

function addNode(
  nodes: NodeMap,
  edges: EdgeSet,
  edgeList: DepEdge[],
  name: string,
  version: string,
  type: 'prod' | 'dev',
  transitive: boolean,
  depth: number,
  parentName?: string
) {
  if (!nodes[name]) {
    nodes[name] = {
      id: name,
      label: name,
      version: cleanVersion(version),
      type,
      transitive,
      vulnerability: getVulnerability(name),
      depth,
    };
  } else {
    // Update to shallowest depth
    if (depth < nodes[name].depth) {
      nodes[name].depth = depth;
    }
    // If parent is root (depth 0) and we already have a transitive entry, upgrade to direct
    if (!transitive && nodes[name].transitive) {
      nodes[name].transitive = false;
      nodes[name].type = type;
    }
  }

  if (parentName) {
    const edgeKey = `${parentName}->${name}`;
    if (!edges[edgeKey]) {
      edges[edgeKey] = true;
      edgeList.push({ source: parentName, target: name });
    }
  }
}

function expandTransitives(
  nodes: NodeMap,
  edges: EdgeSet,
  edgeList: DepEdge[],
  parentName: string,
  type: 'prod' | 'dev',
  depth: number
) {
  const transitive = getKnownTransitive(parentName);
  if (!transitive) return;

  for (const [depName, depVersion] of Object.entries(transitive)) {
    const fullName = depName;
    addNode(nodes, edges, edgeList, fullName, depVersion, type, true, depth + 1, parentName);

    // Recurse one more level for major packages
    if (depName === 'debug' || depName === 'qs' || depName === 'safe-buffer' || depName === 'mime') {
      expandTransitives(nodes, edges, edgeList, fullName, type, depth + 1);
    }
  }
}

export function parsePackageJson(json: string): GraphData | { error: string } {
  let pkg: PackageJson;
  try {
    pkg = JSON.parse(json);
  } catch {
    return { error: 'Invalid JSON. Please check your package.json syntax.' };
  }

  if (!pkg.dependencies && !pkg.devDependencies) {
    return { error: 'No "dependencies" or "devDependencies" found in package.json.' };
  }

  const nodes: NodeMap = {};
  const edges: EdgeSet = {};
  const edgeList: DepEdge[] = [];

  // Add root node
  const rootName = pkg.name || 'root-project';
  addNode(nodes, edges, edgeList, rootName, pkg.version || '1.0.0', 'prod', false, 0);

  // Process dependencies
  if (pkg.dependencies) {
    for (const [name, version] of Object.entries(pkg.dependencies)) {
      addNode(nodes, edges, edgeList, name, version, 'prod', false, 1, rootName);
      expandTransitives(nodes, edges, edgeList, name, 'prod', 1);
    }
  }

  // Process devDependencies
  if (pkg.devDependencies) {
    for (const [name, version] of Object.entries(pkg.devDependencies)) {
      addNode(nodes, edges, edgeList, name, version, 'dev', false, 1, rootName);
      expandTransitives(nodes, edges, edgeList, name, 'dev', 1);
    }
  }

  return {
    nodes: Object.values(nodes),
    edges: edgeList,
  };
}

export function fetchFromGitHub(url: string): Promise<string> {
  // Handle GitHub blob URLs
  const rawUrl = url
    .replace('github.com', 'raw.githubusercontent.com')
    .replace('/blob/', '/');

  // Handle shorthand: user/repo
  if (!url.startsWith('http')) {
    const raw = `https://raw.githubusercontent.com/${url}/main/package.json`;
    return fetch(raw).then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}: Could not fetch package.json`);
      return r.text();
    });
  }

  return fetch(rawUrl).then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}: Could not fetch package.json`);
    return r.text();
  });
}
