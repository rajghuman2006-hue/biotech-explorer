import { useMemo, useState, useCallback, memo } from "react";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  forceX,
  forceY,
} from "d3-force";
import Fuse from "fuse.js";
import { Search, Compass, ArrowRight, Layers, Sparkles, X } from "lucide-react";
import type { UAGraphNode, UAKnowledgeGraph, ConceptId } from "../../types/biotech";
import { BIOTECH_CONCEPTS } from "../../data/biotechCurriculum";

interface Props {
  graph: UAKnowledgeGraph | null;
  selectedNodeId: string | null;
  activeConceptId: ConceptId;
  tourActive: boolean;
  tourStepIndex: number;
  onSelectGraphNode: (nodeId: string | null) => void;
  onJumpToConcept: (conceptId: ConceptId) => void;
  onStartTour: () => void;
  onNextTour: () => void;
  onPrevTour: () => void;
  onStopTour: () => void;
  compact?: boolean;
}

interface BioNodeData extends Record<string, unknown> {
  label: string;
  nodeType: string;
  summary: string;
  tags: string[];
  isSelected: boolean;
  isMatched: boolean;
  isDimmed: boolean;
  isTourHighlight: boolean;
}

const NODE_TYPE_COLORS: Record<string, { border: string; badge: string; bar: string }> = {
  article: {
    border: "border-[#0f766e]/30",
    badge: "bg-[#0f766e]/10 text-[#0f766e]",
    bar: "#0f766e",
  },
  entity: {
    border: "border-[#0369a1]/30",
    badge: "bg-[#0369a1]/10 text-[#0369a1]",
    bar: "#0369a1",
  },
  topic: {
    border: "border-[#b45309]/30",
    badge: "bg-[#b45309]/10 text-[#b45309]",
    bar: "#b45309",
  },
  claim: {
    border: "border-[#6d28d9]/30",
    badge: "bg-[#6d28d9]/10 text-[#6d28d9]",
    bar: "#6d28d9",
  },
};

const BioGraphNode = memo(function BioGraphNode({ data }: NodeProps<Node<BioNodeData>>) {
  const palette = NODE_TYPE_COLORS[data.nodeType] ?? NODE_TYPE_COLORS.entity;

  return (
    <div
      className={`relative rounded-xl bg-white border px-3.5 py-2.5 min-w-[165px] max-w-[210px] shadow-sm transition-all cursor-pointer ${
        data.isSelected
          ? "ring-2 ring-[#0f766e] border-[#0f766e] shadow-md"
          : data.isTourHighlight
            ? "ring-2 ring-[#b45309] border-[#b45309]"
            : data.isMatched
              ? "ring-1 ring-[#0369a1] border-[#0369a1]"
              : palette.border
      } ${data.isDimmed ? "opacity-25" : "opacity-100"}`}
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
        style={{ backgroundColor: palette.bar }}
      />
      <Handle type="target" position={Position.Top} className="!bg-[#94a3b8] !w-2 !h-2" />

      <div className="flex items-center justify-between gap-2 mb-1">
        <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${palette.badge}`}>
          {data.nodeType === "article" ? "Concept" : data.nodeType}
        </span>
      </div>
      <div className="font-heading text-sm text-[#14171a] truncate">
        {data.label}
      </div>
      <p className="text-[11px] text-[#5c646d] line-clamp-2 mt-0.5 leading-snug">
        {data.summary}
      </p>

      <Handle type="source" position={Position.Bottom} className="!bg-[#94a3b8] !w-2 !h-2" />
    </div>
  );
});

const nodeTypes = { bioNode: BioGraphNode };

export default function KnowledgeGraphPanel({
  graph,
  selectedNodeId,
  tourActive,
  tourStepIndex,
  onSelectGraphNode,
  onJumpToConcept,
  onStartTour,
  onNextTour,
  onPrevTour,
  onStopTour,
  compact = false,
}: Props) {
  const [search, setSearch] = useState("");
  const [activeLayerId, setActiveLayerId] = useState<string>("all");

  const searchMatches = useMemo(() => {
    if (!graph || !search.trim()) return new Set<string>();
    const fuse = new Fuse(graph.nodes, {
      keys: ["name", "summary", "tags"],
      threshold: 0.35,
    });
    return new Set(fuse.search(search.trim()).map((r) => r.item.id));
  }, [graph, search]);

  const currentTourStep = graph?.tour?.[tourStepIndex];
  const tourHighlightSet = useMemo(
    () => new Set(tourActive && currentTourStep ? currentTourStep.nodeIds : []),
    [tourActive, currentTourStep],
  );

  const { rfNodes, rfEdges } = useMemo(() => {
    if (!graph) return { rfNodes: [] as Node[], rfEdges: [] as Edge[] };

    const visibleLayerNodeIds =
      activeLayerId === "all"
        ? null
        : new Set(graph.layers.find((l) => l.id === activeLayerId)?.nodeIds ?? []);

    const filteredNodes = graph.nodes.filter((n) =>
      visibleLayerNodeIds ? visibleLayerNodeIds.has(n.id) : true,
    );
    const idSet = new Set(filteredNodes.map((n) => n.id));
    const filteredEdges = graph.edges.filter(
      (e) => idSet.has(e.source) && idSet.has(e.target),
    );

    const simNodes = filteredNodes.map((n, idx) => ({
      id: n.id,
      x: Math.cos((idx / Math.max(1, filteredNodes.length)) * Math.PI * 2) * 280,
      y: Math.sin((idx / Math.max(1, filteredNodes.length)) * Math.PI * 2) * 220,
    }));

    const simLinks = filteredEdges.map((e) => ({
      source: e.source,
      target: e.target,
    }));

    const sim = forceSimulation(simNodes)
      .force(
        "link",
        forceLink<
          { id: string; x: number; y: number },
          { source: string; target: string }
        >(simLinks)
          .id((d) => d.id)
          .distance(190),
      )
      .force("charge", forceManyBody().strength(-380))
      .force("x", forceX(0).strength(0.08))
      .force("y", forceY(0).strength(0.08))
      .force("center", forceCenter(0, 0))
      .force("collide", forceCollide(115))
      .stop();

    for (let i = 0; i < 160; i++) sim.tick();

    const posMap = new Map(simNodes.map((n) => [n.id, { x: n.x, y: n.y }]));
    const hasSearch = search.trim().length > 0;

    const nodes: Node<BioNodeData>[] = filteredNodes.map((node) => {
      const pos = posMap.get(node.id) ?? { x: 0, y: 0 };
      const isMatched = searchMatches.has(node.id);
      const isSelected = node.id === selectedNodeId;
      const isTourHighlight = tourHighlightSet.has(node.id);
      const isDimmed = hasSearch && !isMatched && !isSelected;

      return {
        id: node.id,
        type: "bioNode",
        position: { x: pos.x, y: pos.y },
        data: {
          label: node.name,
          nodeType: node.type,
          summary: node.summary,
          tags: node.tags,
          isSelected,
          isMatched,
          isDimmed,
          isTourHighlight,
        },
      };
    });

    const edges: Edge[] = filteredEdges.map((e, i) => {
      const isHighlighted =
        selectedNodeId && (e.source === selectedNodeId || e.target === selectedNodeId);
      return {
        id: `${e.source}->${e.target}-${i}`,
        source: e.source,
        target: e.target,
        animated: Boolean(isHighlighted),
        style: {
          stroke: isHighlighted
            ? "#0f766e"
            : e.type === "contains" || e.type === "builds_on"
              ? "rgba(180, 83, 9, 0.45)"
              : "rgba(100, 116, 139, 0.28)",
          strokeWidth: isHighlighted ? 2.2 : 1.1,
        },
      };
    });

    return { rfNodes: nodes, rfEdges: edges };
  }, [graph, activeLayerId, search, searchMatches, selectedNodeId, tourHighlightSet]);

  const selectedNode: UAGraphNode | undefined = useMemo(
    () => graph?.nodes.find((n) => n.id === selectedNodeId),
    [graph, selectedNodeId],
  );

  const matchedConcept = useMemo(
    () => BIOTECH_CONCEPTS.find((c) => c.graphNodeId === selectedNode?.id),
    [selectedNode],
  );

  const handleNodeClick = useCallback(
    (_: unknown, node: Node) => {
      onSelectGraphNode(node.id);
    },
    [onSelectGraphNode],
  );

  if (!graph) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-[var(--color-text-muted)]">
        Loading Knowledge Graph...
      </div>
    );
  }

  return (
    <div className={`h-full flex ${compact ? "flex-col" : "flex-col lg:flex-row"} gap-2.5`}>
      {/* Graph Canvas Side */}
      <div className="flex-1 min-h-[240px] flex flex-col rounded-2xl border border-[var(--color-border-subtle)] bg-[#f2f4f1] overflow-hidden relative">
        {/* Top Graph Toolbar */}
        <div className="p-2.5 border-b border-[var(--color-border-subtle)] bg-white flex items-center gap-2 z-10">
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-[var(--color-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search concepts, CRISPR..."
              className="w-full pl-8 pr-2.5 py-1.5 rounded-xl bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[#0f766e]"
            />
          </div>

          <button
            type="button"
            onClick={tourActive ? onStopTour : onStartTour}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
              tourActive
                ? "bg-[#fefbf5] border-[#b45309]/40 text-[#b45309]"
                : "bg-[#0f766e] border-[#0f766e] text-white hover:bg-[#115e59]"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{tourActive ? "Exit" : "Tour"}</span>
          </button>
        </div>

        {/* Layer Filter Chips */}
        <div className="px-2.5 py-1.5 border-b border-[var(--color-border-subtle)] bg-[#fafaf8] flex items-center gap-1.5 overflow-x-auto scrollbar-hide z-10">
          <Layers className="w-3.5 h-3.5 text-[var(--color-text-muted)] shrink-0" />
          <button
            type="button"
            onClick={() => setActiveLayerId("all")}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              activeLayerId === "all"
                ? "bg-[#0f766e]/10 text-[#0f766e] border border-[#0f766e]/30"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-elevated)]"
            }`}
          >
            All ({graph.nodes.length})
          </button>
          {graph.layers.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveLayerId(layer.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                activeLayerId === layer.id
                  ? "bg-[#0f766e]/10 text-[#0f766e] border border-[#0f766e]/30"
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-elevated)]"
              }`}
            >
              {layer.name}
            </button>
          ))}
        </div>

        {/* React Flow Canvas */}
        <div className="flex-1 min-h-[200px]">
          <ReactFlow
            key={activeLayerId}
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={nodeTypes}
            onNodeClick={handleNodeClick}
            fitView
            fitViewOptions={{ padding: compact ? 0.18 : 0.24 }}
            minZoom={0.35}
            maxZoom={1.8}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={22}
              size={1}
              color="rgba(20, 23, 26, 0.12)"
            />
            <Controls className="!bg-white !border-[#e5e7eb] !shadow-sm [&>button]:!bg-white [&>button]:!border-[#e5e7eb] [&>button]:!text-[#14171a]" />
          </ReactFlow>
        </div>

        {/* Guided Tour Banner */}
        {tourActive && currentTourStep && (
          <div className="p-2.5 border-t border-[#ebd7b2] bg-[#fefbf5] space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-semibold text-[#b45309]">
                Tour &middot; Step {tourStepIndex + 1} / {graph.tour.length}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={tourStepIndex === 0}
                  onClick={onPrevTour}
                  className="px-2 py-0.5 rounded-lg text-[11px] bg-white border border-[#e5e7eb] text-[#4b5563] disabled:opacity-40 cursor-pointer"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={
                    tourStepIndex >= graph.tour.length - 1 ? onStopTour : onNextTour
                  }
                  className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#b45309] text-white cursor-pointer"
                >
                  {tourStepIndex >= graph.tour.length - 1 ? "Done" : "Next"}
                </button>
              </div>
            </div>
            <div className="font-heading text-sm text-[#14171a]">{currentTourStep.title}</div>
            <p className="text-[11px] text-[var(--color-text-secondary)] leading-snug line-clamp-2">
              {currentTourStep.description}
            </p>
          </div>
        )}
      </div>

      {/* Node Inspector (Full panel on PC, clean dismissible compact sheet on Mobile when a node is selected) */}
      {(!compact || selectedNode) && (
        <div
          className={`${
            compact ? "max-h-[168px]" : "w-full lg:w-[320px]"
          } shrink-0 rounded-2xl bg-white border border-[var(--color-border-subtle)] p-3.5 overflow-y-auto space-y-2.5 shadow-2xs`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0f766e] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Knowledge Node
            </span>
            {compact && selectedNode && (
              <button
                type="button"
                onClick={() => onSelectGraphNode(null)}
                aria-label="Close node info"
                className="text-[var(--color-text-muted)] hover:text-[#14171a] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {selectedNode ? (
            <div className="space-y-2">
              <div>
                <div className="text-[10px] font-mono-code uppercase text-[#0369a1]">
                  {selectedNode.type} &middot; {selectedNode.complexity}
                </div>
                <h3 className="font-heading text-lg text-[#14171a]">{selectedNode.name}</h3>
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                {selectedNode.summary}
              </p>
              {!compact && selectedNode.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedNode.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[10px] font-mono-code bg-[var(--color-elevated)] border border-[var(--color-border-subtle)] text-[var(--color-text-secondary)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              {matchedConcept && (
                <button
                  type="button"
                  onClick={() => onJumpToConcept(matchedConcept.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-[#0f766e] text-white hover:bg-[#115e59] transition-colors cursor-pointer"
                >
                  Open 3D Lab &amp; Full Notes
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <p className="text-xs text-[var(--color-text-muted)]">
              Tap any concept or entity node in the graph to inspect how cells, chromosomes,
              genes, CRISPR, and biotech connect.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
