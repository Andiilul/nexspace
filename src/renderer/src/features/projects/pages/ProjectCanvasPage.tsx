import { Box, Button, Flex, Input, NativeSelect, Stack, Text } from '@chakra-ui/react'
import {
  ReactFlow, ReactFlowProvider, Background, Controls, MarkerType,
  addEdge, useNodesState, useEdgesState,
  type Connection, type ReactFlowInstance,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useMemo, useState } from 'react'
import { useProjectDetails } from './ProjectDetailPage'
import type { ProjectCanvas } from '../../../../../shared/types/project'
import { colors } from '../../../../../shared/palette'
import CanvasNodeView, { CanvasTasksContext, CanvasEditingContext } from '../canvas/CanvasNodeView'
import { flowNodes, flowEdges, readCanvas, writeCanvas, noteDocument, type FlowNode, type FlowEdge } from '../canvas/canvas-model'

const nodeTypes = { note: CanvasNodeView, task: CanvasNodeView }

export default function ProjectCanvasPage() {
  const { details } = useProjectDetails()
  const [selectedID, setSelectedID] = useState(details.canvases[0]?.canvasID ?? '')
  const [draft, setDraft] = useState<ProjectCanvas | null>(null)
  const canvas = details.canvases.find((item) => item.canvasID === selectedID) ?? draft
  function createCanvas() {
    const now = new Date().toISOString()
    const item: ProjectCanvas = {
      canvasID: crypto.randomUUID(), projectID: details.project.projectID, name: 'Untitled canvas',
      nodes: '[]', edges: '[]', viewport: '{"x":0,"y":0,"zoom":1}', schemaVersion: 1,
      createdAt: now, updatedAt: now,
    }
    setDraft(item); setSelectedID(item.canvasID)
  }
  return (
    <Stack gap="4" minWidth="0">
      [ UNDER DEVELOPMENT ]
      <Flex gap="3" wrap="wrap" align="center">
        <NativeSelect.Root width="240px">
          <NativeSelect.Field aria-label="Canvas" value={selectedID}
            onChange={(event) => setSelectedID(event.target.value)}>
            {!canvas && <option value="">Choose canvas</option>}
            {details.canvases.map((item) => <option key={item.canvasID} value={item.canvasID}>{item.name}</option>)}
            {draft && !details.canvases.some((item) => item.canvasID === draft.canvasID) &&
              <option value={draft.canvasID}>{draft.name} (unsaved)</option>}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
        <Button variant="outline" size="sm" onClick={createCanvas}>New canvas</Button>
      </Flex>
      {canvas ? <CanvasLoader key={canvas.canvasID} canvas={canvas} /> :
        <Text color={colors.textMuted}>Belum ada canvas. Pilih New canvas untuk mulai.</Text>}
    </Stack>
  )
}

function CanvasLoader({ canvas }: { canvas: ProjectCanvas }) {
  const result = useMemo(() => {
    try { return { document: readCanvas(canvas), error: '' } }
    catch (error) { return { document: null, error: error instanceof Error ? error.message : 'Canvas tidak dapat dibuka.' } }
  }, [canvas])
  if (!result.document) return <Text role="alert">{result.error}</Text>
  return <ReactFlowProvider><CanvasEditor canvas={canvas} document={result.document} /></ReactFlowProvider>
}

function CanvasEditor({ canvas, document }: { canvas: ProjectCanvas; document: ReturnType<typeof readCanvas> }) {
  const { details, refresh } = useProjectDetails()
  const [nodes, setNodes, applyNodes] = useNodesState<FlowNode>(flowNodes(document))
  const [edges, setEdges, applyEdges] = useEdgesState<FlowEdge>(flowEdges(document))
  const [instance, setInstance] = useState<ReactFlowInstance<FlowNode, FlowEdge> | null>(null)
  const [name, setName] = useState(canvas.name)
  const [dirty, setDirty] = useState(!details.canvases.some((item) => item.canvasID === canvas.canvasID))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const selectedNode = nodes.find((node) => node.selected)
  const selectedEdge = edges.find((edge) => edge.selected)
  function addNode(taskID?: string) {
    if (!instance) return
    const model = {
      nodeID: crypto.randomUUID(), x: 0, y: 0, width: 280, height: 200, color: null,
      ...(taskID ? { type: 'task' as const, taskID } : { type: 'note' as const, content: noteDocument('New note') }),
    }
    const element = window.document.querySelector('[data-canvas-surface]')
    const bounds = element?.getBoundingClientRect()
    const position = instance.screenToFlowPosition({ x: (bounds?.left ?? 0) + 100, y: (bounds?.top ?? 0) + 100 })
    const node: FlowNode = { id: model.nodeID, type: model.type, position, style: { width: model.width, height: model.height }, data: { model } }
    setNodes((current) => [...current.map((item) => ({ ...item, selected: false })), { ...node, selected: true }])
    setDirty(true)
  }
  function connect(connection: Connection) {
    setEdges((current) => addEdge({ ...connection, id: crypto.randomUUID(), data: { color: null },
      style: { stroke: colors.accent }, markerEnd: { type: MarkerType.ArrowClosed, color: colors.accent } }, current))
    setDirty(true)
  }
  async function save() {
    if (!instance || saving) return
    setSaving(true); setError('')
    try {
      const snapshot = writeCanvas(instance.getNodes(), instance.getEdges(), instance.getViewport())
      await window.nexspace.projects.saveCanvas({ ...snapshot, canvasID: canvas.canvasID, projectID: canvas.projectID, name })
      await refresh()
      setDirty(false)
    } catch (error) { setError(error instanceof Error ? error.message : 'Gagal menyimpan canvas.') }
    finally { setSaving(false) }
  }
  return (
    <Stack gap="3">
      <Flex gap="2" align="center" wrap="wrap">
        <Input aria-label="Canvas name" value={name} width="220px" size="sm" maxLength={120} disabled={saving}
          onChange={(event) => { setName(event.target.value); setDirty(true) }} />
        <Button size="sm" variant="outline" disabled={!instance || saving} onClick={() => addNode()}>+ Note</Button>
        <NativeSelect.Root width="200px" size="sm" disabled={!instance || saving}>
          <NativeSelect.Field aria-label="Add Task Box" value="" onChange={(event) => addNode(event.target.value)}>
            <option value="">+ Task Box</option>
            {details.tasks.map((task) => <option key={task.taskID} value={task.taskID}>{task.name}</option>)}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
        <Button size="sm" onClick={() => void save()} disabled={!instance || saving || !dirty || !name.trim()}>
          {saving ? 'Saving…' : 'Save canvas'}
        </Button>
        {(selectedNode || selectedEdge) && <Flex as="label" gap="2" align="center" fontSize="xs">
          Color
          <Box asChild width="28px" height="28px" border="0" p="0" cursor="pointer">
            <input type="color" aria-label={selectedNode ? 'Node color' : 'Arrow color'} disabled={saving}
              value={(selectedNode?.data.model.color ?? selectedEdge?.data?.color ?? '#c0ed82').slice(0, 7)}
              onChange={(event) => {
                const color = event.target.value
                if (selectedNode) setNodes((current) => current.map((node) => node.id === selectedNode.id
                  ? { ...node, data: { model: { ...node.data.model, color } } } : node))
                else if (selectedEdge) setEdges((current) => current.map((edge) => edge.id === selectedEdge.id
                  ? { ...edge, data: { color }, style: { ...edge.style, stroke: color }, markerEnd: { type: MarkerType.ArrowClosed, color } } : edge))
                setDirty(true)
              }} />
          </Box>
        </Flex>}
        <Text fontSize="xs" color={colors.textMuted} role="status">{dirty ? 'Unsaved changes' : 'Saved'}</Text>
      </Flex>
      {error && <Text role="alert" color={colors.warning}>{error}</Text>}
      <CanvasTasksContext.Provider value={details.tasks}>
        <CanvasEditingContext.Provider value={{ disabled: saving, changed: () => setDirty(true) }}>
        <Box data-canvas-surface height="65vh" minHeight="440px" width="full" borderWidth="1px"
          borderColor={colors.border} borderRadius="lg" overflow="hidden" bg={colors.canvas} pointerEvents={saving ? 'none' : 'auto'}>
          <ReactFlow<FlowNode, FlowEdge>
            nodes={nodes} edges={edges} nodeTypes={nodeTypes} forceColorMode="dark"
            onNodesChange={(changes) => {
              applyNodes(changes)
              if (changes.toArray().some((item) => item.type !== 'select' && (item.type !== 'dimensions' || item.resizing))) setDirty(true)
            }}
            onEdgesChange={(changes) => { applyEdges(changes); if (changes.toArray().some((item) => item.type !== 'select')) setDirty(true) }}
            onConnect={connect} onInit={setInstance} defaultViewport={document.viewport}
            onMoveEnd={() => setDirty(true)} minZoom={0.1} maxZoom={4}
            nodesDraggable={!saving} nodesConnectable={!saving} elementsSelectable={!saving}
            deleteKeyCode={saving ? null : ['Backspace', 'Delete']}
            onNodesDelete={(deleted) => {
              const ids = new Set(deleted.map((item) => item.id))
              setEdges((current) => current.filter((edge) => !ids.has(edge.source) && !ids.has(edge.target)))
              setDirty(true)
            }}
          >
            <Background color={colors.border} gap={24} />
            <Controls />
          </ReactFlow>
        </Box>
        </CanvasEditingContext.Provider>
      </CanvasTasksContext.Provider>
      <Text fontSize="xs" color={colors.textMuted}>
        Drag to move · Connect the handles to draw an arrow · Select and press Delete to remove · Save before leaving
      </Text>
    </Stack>
  )
}
