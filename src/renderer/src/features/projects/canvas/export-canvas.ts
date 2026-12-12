import { toJpeg, toPng } from "html-to-image";
import { getNodesBounds } from "@xyflow/react";
import type { FlowNode } from "./canvas-model";

/** Render the entire board without changing its live viewport or saved data. */
export async function exportCanvasImage(
  surface: HTMLElement,
  nodes: FlowNode[],
  format: "png" | "jpg",
  background: string | undefined,
): Promise<string> {
  const viewport = surface.querySelector<HTMLElement>(".react-flow__viewport");
  if (!viewport) throw new Error("Canvas is not ready to export.");
  await document.fonts.ready;
  const bounds = nodes.length
    ? getNodesBounds(nodes)
    : { x: 0, y: 0, width: 1120, height: 720 };
  const padding = 40;
  const width = Math.ceil(bounds.width + padding * 2);
  const height = Math.ceil(bounds.height + padding * 2);
  // Preserve a useful resolution while limiting browser bitmap memory.
  const pixelRatio = Math.min(
    2,
    8192 / Math.max(width, height),
    Math.sqrt(16_000_000 / (width * height)),
  );
  const options = {
    width,
    height,
    pixelRatio,
    backgroundColor: background ?? (format === "jpg" ? "#FFFFFF" : undefined),
    skipFonts: true,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${padding - bounds.x}px, ${padding - bounds.y}px) scale(1)`,
      transformOrigin: "0 0",
    },
    filter: (node: HTMLElement) =>
      !node.classList?.contains("react-flow__handle") &&
      !node.classList?.contains("react-flow__resize-control") &&
      !node.classList?.contains("react-flow__selection"),
  };
  return format === "png"
    ? toPng(viewport, options)
    : toJpeg(viewport, { ...options, quality: 0.95 });
}
