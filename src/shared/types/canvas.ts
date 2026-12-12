export type CanvasNode = {
  nodeID: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
} & ({ type: "note"; content: string } | { type: "task"; taskID: string });

export interface CanvasEdge {
  textColor?: string | null;
  edgeID: string;
  sourceNodeID: string;
  targetNodeID: string;
  sourceHandle: string | null;
  targetHandle: string | null;
  label: string | null;
  color: string | null;
}

export interface CanvasDocument {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  viewport: { x: number; y: number; zoom: number };
  schemaVersion: 1;
}

export interface SaveCanvasInput extends CanvasDocument {
  canvasID: string;
  projectID: string;
  name: string;
}

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const finite = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);
const id = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const color = (value: unknown) =>
  value === null ||
  (typeof value === "string" && /^#[\da-f]{6}([\da-f]{2})?$/i.test(value));
const optionalText = (value: unknown) =>
  value === null || typeof value === "string";

export function validateCanvasDocument(
  value: unknown,
): asserts value is CanvasDocument {
  if (
    !record(value) ||
    value.schemaVersion !== 1 ||
    !Array.isArray(value.nodes) ||
    !Array.isArray(value.edges) ||
    !record(value.viewport) ||
    !finite(value.viewport.x) ||
    !finite(value.viewport.y) ||
    !finite(value.viewport.zoom) ||
    value.viewport.zoom < 0.1 ||
    value.viewport.zoom > 4
  )
    throw new Error("Format canvas tidak valid atau versi belum didukung.");
  const nodes = new Set<string>();
  for (const node of value.nodes) {
    if (
      !record(node) ||
      !id(node.nodeID) ||
      nodes.has(node.nodeID) ||
      !finite(node.x) ||
      !finite(node.y) ||
      !finite(node.width) ||
      !finite(node.height) ||
      node.width <= 0 ||
      node.height <= 0 ||
      !color(node.color) ||
      (node.backgroundColor !== undefined && !color(node.backgroundColor)) ||
      (node.textColor !== undefined && !color(node.textColor))
    )
      throw new Error("Node canvas tidak valid.");
    if (node.type === "note") {
      if (typeof node.content !== "string")
        throw new Error("Isi note tidak valid.");
      try {
        JSON.parse(node.content);
      } catch {
        throw new Error("Isi note harus berupa JSON rich text.");
      }
    } else if (node.type !== "task" || !id(node.taskID))
      throw new Error("Tipe node tidak valid.");
    nodes.add(node.nodeID);
  }
  const edges = new Set<string>();
  for (const edge of value.edges) {
    if (
      !record(edge) ||
      !id(edge.edgeID) ||
      edges.has(edge.edgeID) ||
      !id(edge.sourceNodeID) ||
      !id(edge.targetNodeID) ||
      !nodes.has(edge.sourceNodeID) ||
      !nodes.has(edge.targetNodeID) ||
      !color(edge.color) ||
      (edge.textColor !== undefined && !color(edge.textColor)) ||
      !optionalText(edge.sourceHandle) ||
      !optionalText(edge.targetHandle) ||
      !optionalText(edge.label)
    )
      throw new Error("Arrow canvas tidak valid.");
    edges.add(edge.edgeID);
  }
}
export interface CanvasImageExport {
  format: "png" | "jpg";
  name: string;
  dataUrl: string;
}
