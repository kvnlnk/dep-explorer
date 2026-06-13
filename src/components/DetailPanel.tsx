import type { DepNode } from '../types';

interface DetailPanelProps {
  node: DepNode | null;
  onClose: () => void;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#f44336',
  high: '#ff9800',
  medium: '#ffeb3b',
  low: '#4caf50',
};

export default function DetailPanel({ node, onClose }: DetailPanelProps) {
  if (!node) {
    return (
      <div className="detail-panel empty">
        <div className="detail-placeholder">
          <span className="detail-icon">🔍</span>
          <p>Click a node to see details</p>
          <span className="detail-hint">Drag nodes to rearrange the graph</span>
          <span className="detail-hint">Scroll to zoom, drag to pan</span>
        </div>
        <div className="legend">
          <h3>Legend</h3>
          <div className="legend-item"><span className="legend-dot" style={{ background: '#ffb74d' }} /> Root Project</div>
          <div className="legend-item"><span className="legend-dot" style={{ background: '#4fc3f7' }} /> Production Dep</div>
          <div className="legend-item"><span className="legend-dot" style={{ background: '#81c784' }} /> Dev Dep</div>
          <div className="legend-item"><span className="legend-dot" style={{ background: '#9e9e9e' }} /> Transitive Dep</div>
          <div className="legend-item">
            <span className="legend-dot dashed" style={{ borderColor: '#f44336', borderStyle: 'dashed' }} />
            Vulnerable (red=critical)
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <h3 className="detail-title">{node.label}</h3>
        <button className="detail-close" onClick={onClose}>✕</button>
      </div>

      <div className="detail-body">
        <div className="detail-row">
          <span className="detail-label">Version</span>
          <span className="detail-value">{node.version}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Type</span>
          <span className={`detail-badge ${node.type}`}>
            {node.type === 'prod' ? 'Production' : 'Development'}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Depth</span>
          <span className="detail-value">{node.depth}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Transitive</span>
          <span className="detail-value">{node.transitive ? 'Yes' : 'No'}</span>
        </div>

        {node.vulnerability && (
          <div className="vuln-section">
            <h4 className="vuln-title">⚠ Security Alert</h4>
            <div className="detail-row">
              <span className="detail-label">Severity</span>
              <span
                className="detail-badge severity"
                style={{
                  background: SEVERITY_COLORS[node.vulnerability.severity],
                  color: node.vulnerability.severity === 'medium' || node.vulnerability.severity === 'low' ? '#000' : '#fff',
                }}
              >
                {node.vulnerability.severity.toUpperCase()}
              </span>
            </div>
            <p className="vuln-advisory">{node.vulnerability.advisory}</p>
          </div>
        )}

        <div className="detail-package-manager">
          <h4>Quick Install</h4>
          <code className="install-cmd">npm install {node.label}@{node.version}</code>
        </div>
      </div>
    </div>
  );
}
