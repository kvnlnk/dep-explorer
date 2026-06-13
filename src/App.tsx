import { useState, useCallback } from 'react';
import type { DepNode, GraphData } from './types';
import { parsePackageJson, fetchFromGitHub } from './parser';
import InputPanel from './components/InputPanel';
import GraphView from './components/GraphView';
import DetailPanel from './components/DetailPanel';
import './App.css';

function App() {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedNode, setSelectedNode] = useState<DepNode | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInput, setShowInput] = useState(true);

  const handleParse = useCallback((json: string) => {
    setError(null);
    setLoading(false);
    setSelectedNode(null);
    const result = parsePackageJson(json);
    if ('error' in result) {
      setError(result.error);
      setGraphData(null);
    } else {
      setGraphData(result);
      setShowInput(false);
    }
  }, []);

  const handleFetchUrl = useCallback(async (url: string) => {
    setError(null);
    setLoading(true);
    setSelectedNode(null);
    try {
      const json = await fetchFromGitHub(url);
      const result = parsePackageJson(json);
      if ('error' in result) {
        setError(result.error);
        setGraphData(null);
      } else {
        setGraphData(result);
        setShowInput(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch package.json');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNodeClick = useCallback((node: DepNode | null) => {
    setSelectedNode(node);
  }, []);

  const handleNewGraph = () => {
    setShowInput(true);
    setGraphData(null);
    setSelectedNode(null);
    setError(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">
            <span className="title-icon">⬡</span> dep-explorer
          </h1>
          <span className="app-subtitle">Dependency Graph Visualizer</span>
        </div>
        <div className="header-right">
          {graphData && (
            <button className="new-graph-btn" onClick={handleNewGraph}>
              + New Graph
            </button>
          )}
          <span className="node-count">
            {graphData ? `${graphData.nodes.length} nodes · ${graphData.edges.length} edges` : ''}
          </span>
        </div>
      </header>

      <main className="app-main">
        {showInput && (
          <div className="input-section">
            <div className="input-card">
              <h2 className="input-title">Paste your package.json</h2>
              <p className="input-desc">
                Paste the contents of your package.json or provide a GitHub URL to visualize your dependency graph.
              </p>
              <InputPanel
                onParse={handleParse}
                onFetchUrl={handleFetchUrl}
                loading={loading}
                error={error}
              />
            </div>
          </div>
        )}

        {graphData && !showInput && (
          <div className="graph-section">
            <GraphView
              nodes={graphData.nodes}
              edges={graphData.edges}
              onNodeClick={handleNodeClick}
              selectedNodeId={selectedNode?.id || null}
            />
            <DetailPanel
              node={selectedNode}
              onClose={() => setSelectedNode(null)}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
