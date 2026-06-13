import { useEffect, useRef, useCallback } from 'react';
import * as d3 from 'd3';
import type { DepNode, DepEdge } from '../types';

interface GraphViewProps {
  nodes: DepNode[];
  edges: DepEdge[];
  onNodeClick: (node: DepNode | null) => void;
  selectedNodeId: string | null;
}

const COLORS: Record<string, string> = {
  prod: '#4fc3f7',
  dev: '#81c784',
  transitive: '#9e9e9e',
  root: '#ffb74d',
};

const VULN_COLORS: Record<string, string> = {
  critical: '#f44336',
  high: '#ff9800',
  medium: '#ffeb3b',
  low: '#4caf50',
};

type D3DragEvent = d3.D3DragEvent<SVGGElement, DepNode, DepNode>;

export default function GraphView({ nodes, edges, onNodeClick, selectedNodeId }: GraphViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getNodeColor = useCallback((node: DepNode) => {
    if (node.vulnerability) {
      return VULN_COLORS[node.vulnerability.severity] || COLORS.prod;
    }
    if (node.depth === 0) return COLORS.root;
    if (node.transitive) return COLORS.transitive;
    return node.type === 'dev' ? COLORS.dev : COLORS.prod;
  }, []);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    // Zoom behavior
    const g = svg.append('g');
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Force simulation — use `any` cast to bridge D3 generic mismatch
    const simulation = d3.forceSimulation<DepNode>(nodes as any)
      .force('link', d3.forceLink<DepNode, DepEdge>(edges as any)
        .id(d => d.id)
        .distance(100)
        .strength(0.5))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(30));

    // Draw links
    const link = g.append('g')
      .selectAll('line')
      .data(edges)
      .join('line')
      .attr('stroke', (d: DepEdge) => {
        const targetId = typeof d.target === 'object' ? (d.target as DepNode).id : d.target;
        const targetNode = nodes.find(n => n.id === targetId);
        return targetNode?.transitive ? '#555' : '#888';
      })
      .attr('stroke-width', (d: DepEdge) => {
        const targetId = typeof d.target === 'object' ? (d.target as DepNode).id : d.target;
        const targetNode = nodes.find(n => n.id === targetId);
        return targetNode?.transitive ? 0.5 : 1.5;
      })
      .attr('stroke-opacity', 0.6);

    // Draw node groups
    const node = g.append('g')
      .selectAll('g.node-group')
      .data(nodes)
      .join('g')
      .attr('class', 'node-group')
      .style('cursor', 'pointer');

    // Drag behavior
    const drag = d3.drag<SVGGElement, DepNode>()
      .on('start', (event: D3DragEvent, d: DepNode) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event: D3DragEvent, d: DepNode) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event: D3DragEvent, d: DepNode) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(drag as any);

    // Node circles
    node.append('circle')
      .attr('r', (d: DepNode) => d.depth === 0 ? 12 : d.transitive ? 5 : 8)
      .attr('fill', (d: DepNode) => getNodeColor(d))
      .attr('stroke', (d: DepNode) => d.id === selectedNodeId ? '#fff' : 'transparent')
      .attr('stroke-width', 3);

    // Vulnerability indicator ring
    node.append('circle')
      .attr('class', 'vuln-ring')
      .attr('r', (d: DepNode) => d.depth === 0 ? 16 : d.transitive ? 9 : 12)
      .attr('fill', 'none')
      .attr('stroke', (d: DepNode) => d.vulnerability ? VULN_COLORS[d.vulnerability.severity] : 'none')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '3,3');

    // Node labels
    node.append('text')
      .attr('dx', (d: DepNode) => d.depth === 0 ? 16 : 12)
      .attr('dy', 4)
      .text((d: DepNode) => {
        if (d.depth === 0) return d.label;
        if (d.transitive) return '';
        return d.label.length > 14 ? d.label.slice(0, 12) + '...' : d.label;
      })
      .attr('fill', '#e0e0e0')
      .attr('font-size', (d: DepNode) => d.depth === 0 ? 13 : 10)
      .attr('font-family', 'monospace');

    // Tooltip
    node.append('title')
      .text((d: DepNode) =>
        `${d.label}@${d.version}${d.transitive ? ' (transitive)' : ''}` +
        (d.vulnerability ? `\n⚠ ${d.vulnerability.severity.toUpperCase()}: ${d.vulnerability.advisory}` : '')
      );

    // Click handler
    node.on('click', (_event: MouseEvent, d: DepNode) => {
      onNodeClick(d);
    });

    // Tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    // Apply highlight
    node.attr('opacity', (d: DepNode) => {
      if (!selectedNodeId) return 1;
      if (d.id === selectedNodeId) return 1;

      const isConnected = edges.some(e => {
        const sourceId = typeof e.source === 'object' ? (e.source as DepNode).id : e.source;
        const targetId = typeof e.target === 'object' ? (e.target as DepNode).id : e.target;
        return (sourceId === selectedNodeId && targetId === d.id) ||
               (targetId === selectedNodeId && sourceId === d.id);
      });
      return isConnected ? 1 : 0.2;
    });

    link.attr('opacity', (d: any) => {
      if (!selectedNodeId) return 1;
      const sourceId = typeof d.source === 'object' ? d.source.id : d.source;
      const targetId = typeof d.target === 'object' ? d.target.id : d.target;
      return (sourceId === selectedNodeId || targetId === selectedNodeId) ? 1 : 0.1;
    });

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [nodes, edges, selectedNodeId, getNodeColor, onNodeClick]);

  const handleResetZoom = () => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.transition().duration(500).call(
      d3.zoom<SVGSVGElement, unknown>().transform,
      d3.zoomIdentity
    );
  };

  return (
    <div className="graph-container" ref={containerRef}>
      <button className="reset-zoom-btn" onClick={handleResetZoom} title="Reset zoom">
        ⊞ Reset View
      </button>
      <svg ref={svgRef} className="graph-svg" />
    </div>
  );
}
