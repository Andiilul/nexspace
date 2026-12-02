import { Box, Stack, Text, Textarea } from '@chakra-ui/react'
import { Handle, NodeResizer, Position, useReactFlow, type NodeProps } from '@xyflow/react'
import { createContext, useContext } from 'react'
import type { ProjectTask } from '../../../../../shared/types/project'
import { colors } from '../../../../../shared/palette'
import { noteDocument, noteText, type FlowNode } from './canvas-model'

export const CanvasTasksContext = createContext<ProjectTask[]>([])
export const CanvasEditingContext = createContext({ disabled: false, changed: () => {} })

export default function CanvasNodeView({ id, data, selected }: NodeProps<FlowNode>) {
  const { updateNodeData } = useReactFlow<FlowNode>()
  const tasks = useContext(CanvasTasksContext)
  const editing = useContext(CanvasEditingContext)
  const model = data.model
  const task = model.type === 'task' ? tasks.find((item) => item.taskID === model.taskID) : undefined
  return (
    <Box height="full" width="full" bg={colors.surface} color={colors.text} p="4"
      borderWidth="1px" borderColor={selected ? colors.accent : model.color ?? colors.border}
      borderRadius="lg" overflow="hidden">
      <NodeResizer isVisible={selected} minWidth={200} minHeight={150} color={model.color ?? colors.accent} />
      <Handle type="target" position={Position.Left} />
      <Stack gap="3" height="full">
        <Text fontSize="xs" color={model.color ?? colors.accent} fontWeight="semibold">
          {model.type === 'note' ? 'NOTE' : 'TASK'}
        </Text>
        {model.type === 'note' ? <Textarea key={id} className="nodrag nowheel"
          aria-label="Canvas note" defaultValue={noteText(model.content)} size="sm" flex="1" minHeight="0"
          disabled={editing.disabled}
          resize="none" border="0" p="0" bg="transparent"
          onChange={(event) => {
            updateNodeData(id, { model: { ...model, content: noteDocument(event.target.value) } })
            editing.changed()
          }}
        /> : <Stack gap="2">
          <Text fontWeight="medium" fontSize="sm" overflowWrap="anywhere">{task?.name ?? 'Task tidak ditemukan'}</Text>
          <Text fontSize="xs" color={colors.textMuted}>{task?.status ?? model.taskID}</Text>
          {task?.description && <Text fontSize="xs" color={colors.textSecondary} lineClamp="3">{task.description}</Text>}
        </Stack>}
      </Stack>
      <Handle type="source" position={Position.Right} />
    </Box>
  )
}
