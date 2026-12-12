import { MarkerType, type Edge, type Node } from "@xyflow/react";
import {
  validateCanvasDocument,
  type CanvasDocument,
  type CanvasNode,
} from "../../../../../shared/types/canvas";
import type { ProjectCanvas } from "../../../../../shared/types/project";
const colors = { accent: "#6B7280" };

export type FlowNode = Node<{ model: CanvasNode }, "note" | "task">;
export type FlowEdge = Edge<{
  color: string | null;
  textColor?: string | null;
}>;

export function readCanvas(canvas: ProjectCanvas): CanvasDocument {
  const document = {
    nodes: JSON.parse(canvas.nodes),
    edges: JSON.parse(canvas.edges),
    viewport: JSON.parse(canvas.viewport),
    schemaVersion: canvas.schemaVersion,
  };
  validateCanvasDocument(document);
  return document;
}

export function flowNodes(document: CanvasDocument): FlowNode[] {
  return document.nodes.map((model) => ({
    id: model.nodeID,
    type: model.type,
    position: { x: model.x, y: model.y },
    style: { width: model.width, height: model.height },
    data: { model },
  }));
}

export function flowEdges(document: CanvasDocument): FlowEdge[] {
  return document.edges.map((edge) => ({
    id: edge.edgeID,
    source: edge.sourceNodeID,
    target: edge.targetNodeID,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    label: edge.label ?? undefined,
    data: { color: edge.color, textColor: edge.textColor },
    labelStyle: { fill: edge.textColor ?? "#202020" },
    labelBgStyle: { fill: "#FFFFFF" },
    style: { stroke: edge.color ?? colors.accent },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: edge.color ?? colors.accent,
    },
  }));
}

export function writeCanvas(
  nodes: FlowNode[],
  edges: FlowEdge[],
  viewport: CanvasDocument["viewport"],
): CanvasDocument {
  return {
    schemaVersion: 1,
    viewport,
    nodes: nodes.map((node) => ({
      ...node.data.model,
      nodeID: node.id,
      x: node.position.x,
      y: node.position.y,
      width: node.measured?.width ?? node.data.model.width,
      height: node.measured?.height ?? node.data.model.height,
    })),
    edges: edges.map((edge) => ({
      edgeID: edge.id,
      sourceNodeID: edge.source,
      targetNodeID: edge.target,
      sourceHandle: edge.sourceHandle ?? null,
      targetHandle: edge.targetHandle ?? null,
      textColor: edge.data?.textColor ?? null,
      label: typeof edge.label === "string" ? edge.label : null,
      color: edge.data?.color ?? null,
    })),
  };
}

export function noteDocument(text: string): string {
  return JSON.stringify({
    type: "doc",
    content: [{ type: "paragraph", content: [{ type: "text", text }] }],
  });
}

export function noteText(content: string): string {
  function collect(value: unknown): string {
    if (!value || typeof value !== "object") return "";
    const node = value as { text?: string; type?: string; content?: unknown[] };
    if (typeof node.text === "string") return node.text;
    return (node.content ?? [])
      .map(collect)
      .join(node.type === "doc" ? "\n" : "");
  }
  try {
    return collect(JSON.parse(content));
  } catch {
    return content;
  }
}
