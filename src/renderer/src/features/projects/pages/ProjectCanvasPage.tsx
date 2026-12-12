import { useCanvasFullscreen } from "../hooks/useCanvasFullscreen";
import CanvasExportForm from "../components/CanvasExportForm";
import { exportCanvasImage } from "../canvas/export-canvas";
import { NSPButton } from "../../../components/ui/NSPButton";
import CanvasViewportToolbar from "../components/CanvasViewportToolbar";
import { canvasGridColor } from "../canvas/canvas-colors";
import CanvasObjectToolbar from "../components/CanvasObjectToolbar";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";
import { Box, Button, Flex, Stack, Text } from "@chakra-ui/react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  MarkerType,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type ReactFlowInstance,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useProjectDetails } from "./ProjectDetailPage";
import type { ProjectCanvas } from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";
import CanvasNodeView, {
  CanvasTasksContext,
  CanvasEditingContext,
} from "../canvas/CanvasNodeView";
import {
  flowNodes,
  flowEdges,
  readCanvas,
  writeCanvas,
  noteDocument,
  type FlowNode,
  type FlowEdge,
} from "../canvas/canvas-model";

const nodeTypes = { note: CanvasNodeView, task: CanvasNodeView };

export default function ProjectCanvasPage() {
  const { details } = useProjectDetails();
  const [canvas, setCanvas] = useState<ProjectCanvas | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    setError("");
    void window.nexspace.projects
      .getCanvas(details.project.projectID)
      .then((item) => {
        if (active) setCanvas(item);
      })
      .catch((error) => {
        if (active)
          setError(
            error instanceof Error
              ? error.message
              : "Canvas could not be opened.",
          );
      });
    return () => {
      active = false;
    };
  }, [details.project.projectID, retry]);
  if (error)
    return (
      <Stack p="6" gap="3">
        <Text role="alert">{error}</Text>
        <Button onClick={() => setRetry((value) => value + 1)}>
          Try again
        </Button>
      </Stack>
    );
  if (!canvas)
    return (
      <Text p="6" role="status">
        Loading canvas...
      </Text>
    );
  return <CanvasLoader key={canvas.canvasID} canvas={canvas} />;
}

function CanvasLoader({ canvas }: { canvas: ProjectCanvas }) {
  const result = useMemo(() => {
    try {
      return { document: readCanvas(canvas), error: "" };
    } catch (error) {
      return {
        document: null,
        error:
          error instanceof Error ? error.message : "Canvas tidak dapat dibuka.",
      };
    }
  }, [canvas]);
  if (!result.document) return <Text role="alert">{result.error}</Text>;
  return (
    <ReactFlowProvider>
      <CanvasEditor canvas={canvas} document={result.document} />
    </ReactFlowProvider>
  );
}

function CanvasEditor({
  canvas,
  document,
}: {
  canvas: ProjectCanvas;
  document: ReturnType<typeof readCanvas>;
}) {
  const fullscreen = useCanvasFullscreen();
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { details, refresh, setCanvasGuard } = useProjectDetails();
  const [nodes, setNodes, applyNodes] = useNodesState<FlowNode>(
    flowNodes(document),
  );
  const [edges, setEdges, applyEdges] = useEdgesState<FlowEdge>(
    flowEdges(document),
  );
  const [instance, setInstance] = useState<ReactFlowInstance<
    FlowNode,
    FlowEdge
  > | null>(null);
  const name = canvas.name;
  const [background, setBackground] = useState(canvas.background ?? "#FFFFFF");
  const [backgroundSaving, setBackgroundSaving] = useState(false);
  async function changeBackground(value: string) {
    const previous = background;
    setBackground(value);
    setBackgroundSaving(true);
    try {
      await window.nexspace.projects.saveCanvasBackground(
        canvas.projectID,
        canvas.canvasID,
        value,
      );
      setBackground(value);
      setError("");
    } catch (error) {
      setBackground(previous);
      setError(
        error instanceof Error ? error.message : "Unable to save background.",
      );
    } finally {
      setBackgroundSaving(false);
    }
  }
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const persisted = useRef(true);
  const viewportWrites = useRef<Promise<void>>(Promise.resolve());
  const saveBusy = useRef(false);
  const [viewportError, setViewportError] = useState("");
  function saveViewport(viewport: { x: number; y: number; zoom: number }) {
    if (!persisted.current) return;
    viewportWrites.current = viewportWrites.current
      .catch(() => {})
      .then(async () => {
        try {
          await window.nexspace.projects.saveCanvasViewport(
            canvas.projectID,
            canvas.canvasID,
            viewport,
          );
          await refresh();
          setViewportError("");
        } catch (error) {
          setViewportError(
            error instanceof Error
              ? error.message
              : "Unable to save canvas position.",
          );
        }
      });
  }
  const selectedNode = nodes.find((node) => node.selected);
  const selectedEdge = edges.find((edge) => edge.selected);
  function addNode(taskID?: string) {
    if (!instance) return;
    const model = {
      nodeID: crypto.randomUUID(),
      x: 0,
      y: 0,
      width: 280,
      height: 200,
      color: null,
      ...(taskID
        ? { type: "task" as const, taskID }
        : { type: "note" as const, content: noteDocument("New note") }),
    };
    const element = window.document.querySelector("[data-canvas-surface]");
    const bounds = element?.getBoundingClientRect();
    const position = instance.screenToFlowPosition({
      x: (bounds?.left ?? 0) + 100,
      y: (bounds?.top ?? 0) + 100,
    });
    const node: FlowNode = {
      id: model.nodeID,
      type: model.type,
      position,
      style: { width: model.width, height: model.height },
      data: { model },
    };
    setNodes((current) => [
      ...current.map((item) => ({ ...item, selected: false })),
      { ...node, selected: true },
    ]);
    setDirty(true);
  }
  function connect(connection: Connection) {
    setEdges((current) =>
      addEdge(
        {
          ...connection,
          id: crypto.randomUUID(),
          data: { color: null },
          style: { stroke: "#6B7280" },
          markerEnd: { type: MarkerType.ArrowClosed, color: "#6B7280" },
        },
        current,
      ),
    );
    setDirty(true);
  }
  const save = useCallback(async (): Promise<boolean> => {
    if (!instance || saveBusy.current || !name.trim()) return false;
    saveBusy.current = true;
    setSaving(true);
    setError("");
    try {
      await viewportWrites.current;
      const snapshot = writeCanvas(
        instance.getNodes(),
        instance.getEdges(),
        instance.getViewport(),
      );
      await window.nexspace.projects.saveCanvas({
        ...snapshot,
        canvasID: canvas.canvasID,
        projectID: canvas.projectID,
        name,
      });
      persisted.current = true;
      await refresh();
      setDirty(false);
      return true;
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Gagal menyimpan canvas.",
      );
      return false;
    } finally {
      saveBusy.current = false;
      setSaving(false);
    }
  }, [instance, name, canvas.canvasID, canvas.projectID, refresh]);
  useLayoutEffect(() => {
    if (dirty) setCanvasGuard({ save });
    else setCanvasGuard(null);
    return () => setCanvasGuard(null);
  }, [dirty, save, setCanvasGuard]);
  return (
    <Stack
      ref={fullscreen.ref}
      data-canvas-fullscreen={fullscreen.isFullscreen ? "true" : "false"}
      gap="0"
      width="full"
      height={fullscreen.isFullscreen ? "100dvh" : "full"}
      position="relative"
      color={colors.text}
    >
      <Flex
        position="absolute"
        top="4"
        left="4"
        right="4"
        zIndex="5"
        pointerEvents="none"
      >
        <Flex
          pointerEvents="auto"
          gap="2"
          align="center"
          wrap="wrap"
          p="3"
          borderRadius="lg"
          bg={colors.surface}
          shadow="md"
          borderWidth="1px"
          borderColor={colors.border}
        >
          <Button
            size="sm"
            variant="outline"
            disabled={!instance || saving}
            onClick={() => addNode()}
          >
            + Note
          </Button>
          <NSPDropdown
            width="200px"
            size="sm"
            disabled={!instance || saving}
            aria-label="Add Task Box"
            value=""
            onChange={(event) => addNode(event.target.value)}
          >
            <option value="">+ Task Box</option>
            {details.tasks.map((task) => (
              <option key={task.taskID} value={task.taskID}>
                {task.name}
              </option>
            ))}
          </NSPDropdown>
          <Button
            size="sm"
            onClick={() => void save()}
            disabled={!instance || saving || !dirty || !name.trim()}
          >
            {saving ? "Saving…" : "Save canvas"}
          </Button>
          <Text fontSize="xs" color={colors.textMuted} role="status">
            {dirty ? "Unsaved changes" : "Saved"}
          </Text>
          <NSPButton
            size="sm"
            variant="outline"
            disabled={!instance || saving}
            onClick={() => setExportOpen(true)}
          >
            Export
          </NSPButton>
          <Flex as="label" align="center" gap="2" fontSize="xs">
            Background
            <Box asChild width="28px" height="28px" border="0" cursor="pointer">
              <input
                type="color"
                aria-label="Canvas background"
                value={background}
                disabled={backgroundSaving}
                onChange={(event) => void changeBackground(event.target.value)}
              />
            </Box>
          </Flex>
        </Flex>
      </Flex>
      {exportOpen && (
        <CanvasExportForm
          container={fullscreen.ref}
          onClose={() => setExportOpen(false)}
          onExport={async (format, withBackground) => {
            const surface = fullscreen.ref.current?.querySelector<HTMLElement>(
              "[data-canvas-surface]",
            );
            if (!surface || !instance)
              throw new Error("Canvas is not ready to export.");
            let dataUrl: string;
            setExporting(true);
            try {
              await new Promise<void>((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolve()),
                ),
              );
              dataUrl = await exportCanvasImage(
                surface,
                instance.getNodes(),
                format,
                withBackground ? background : undefined,
              );
            } finally {
              setExporting(false);
            }
            return window.nexspace.projects.exportCanvasImage({
              format,
              name: details.project.name + "-canvas",
              dataUrl,
            });
          }}
        />
      )}
      {(selectedNode || selectedEdge) && (
        <CanvasObjectToolbar
          kind={selectedNode ? "node" : "edge"}
          value={
            selectedNode?.data.model ?? selectedEdge?.data ?? { color: null }
          }
          disabled={saving}
          onChange={(patch) => {
            if (selectedNode)
              setNodes((current) =>
                current.map((node) =>
                  node.id === selectedNode.id
                    ? {
                        ...node,
                        data: { model: { ...node.data.model, ...patch } },
                      }
                    : node,
                ),
              );
            else if (selectedEdge)
              setEdges((current) =>
                current.map((edge) => {
                  if (edge.id !== selectedEdge.id) return edge;
                  const data = {
                    color: edge.data?.color ?? null,
                    textColor: edge.data?.textColor,
                    ...patch,
                  };
                  const stroke = data.color ?? "#6B7280";
                  return {
                    ...edge,
                    data,
                    style: { ...edge.style, stroke },
                    markerEnd: { type: MarkerType.ArrowClosed, color: stroke },
                    labelStyle: {
                      ...edge.labelStyle,
                      fill: data.textColor ?? "#202020",
                    },
                  };
                }),
              );
            setDirty(true);
          }}
        />
      )}
      {fullscreen.error && (
        <Text
          role="alert"
          position="absolute"
          bottom="12"
          left="4"
          zIndex="6"
          bg={colors.surface}
          color={colors.error}
        >
          {fullscreen.error}
        </Text>
      )}
      {viewportError && (
        <Text
          position="absolute"
          bottom="12"
          left="4"
          zIndex="6"
          bg={colors.surface}
          role="alert"
          color={colors.error}
        >
          Position autosave failed: {viewportError}
        </Text>
      )}
      {error && (
        <Text
          position="absolute"
          bottom="12"
          left="4"
          zIndex="6"
          bg={colors.surface}
          role="alert"
          color={colors.error}
        >
          {error}
        </Text>
      )}
      <CanvasTasksContext.Provider value={details.tasks}>
        <CanvasEditingContext.Provider
          value={{ disabled: saving, exporting, changed: () => setDirty(true) }}
        >
          <Box
            data-canvas-surface
            height="full"
            minHeight="0"
            flex="1"
            width="full"
            overflow="hidden"
            bg={background}
            pointerEvents={saving ? "none" : "auto"}
          >
            <ReactFlow<FlowNode, FlowEdge>
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              forceColorMode="light"
              style={{ background }}
              onNodesChange={(changes) => {
                applyNodes(changes);
                if (
                  changes
                    .toArray()
                    .some(
                      (item) =>
                        item.type !== "select" &&
                        (item.type !== "dimensions" || item.resizing),
                    )
                )
                  setDirty(true);
              }}
              onEdgesChange={(changes) => {
                applyEdges(changes);
                if (changes.toArray().some((item) => item.type !== "select"))
                  setDirty(true);
              }}
              onConnect={connect}
              onInit={setInstance}
              defaultViewport={document.viewport}
              onMoveEnd={(_event, viewport) => saveViewport(viewport)}
              minZoom={0.1}
              maxZoom={4}
              nodesDraggable={!saving}
              nodesConnectable={!saving}
              elementsSelectable={!saving}
              deleteKeyCode={saving ? null : ["Backspace", "Delete"]}
              onNodesDelete={(deleted) => {
                const ids = new Set(deleted.map((item) => item.id));
                setEdges((current) =>
                  current.filter(
                    (edge) => !ids.has(edge.source) && !ids.has(edge.target),
                  ),
                );
                setDirty(true);
              }}
            >
              <Background
                variant={BackgroundVariant.Lines}
                size={4}
                gap={48}
                lineWidth={0.4}
                color={canvasGridColor(background)}
              />
            </ReactFlow>
          </Box>
        </CanvasEditingContext.Provider>
      </CanvasTasksContext.Provider>
      <CanvasViewportToolbar
        isFullscreen={fullscreen.isFullscreen}
        disabled={!instance || saving || fullscreen.pending}
        onZoomIn={() => {
          void instance?.zoomIn({ duration: 180 });
        }}
        onZoomOut={() => {
          void instance?.zoomOut({ duration: 180 });
        }}
        onFitView={() => {
          void instance?.fitView({ padding: 0.2, duration: 200 });
        }}
        onFullscreen={() => void fullscreen.toggle()}
      />
      <Text
        position="absolute"
        bottom="3"
        left="60px"
        right="3"
        pointerEvents="none"
        fontSize="xs"
        color={colors.textMuted}
        bg={colors.surface}
        borderRadius="md"
        px="2"
        width="fit-content"
      >
        {fullscreen.isFullscreen
          ? "Press Esc or F11 to exit canvas fullscreen"
          : "Drag to move · Connect handles for arrows · Delete to remove · Pan/zoom autosaves; save element changes before leaving"}
      </Text>
    </Stack>
  );
}
