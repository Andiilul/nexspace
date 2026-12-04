import { Badge, Box, Button, Flex, Stack, Text } from '@chakra-ui/react'
import { Link } from 'react-router'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import type { ProjectTask, ProjectMilestone } from '../../../../../shared/types/project'
import { colors } from '../../../../../shared/palette'

export interface ProjectTaskCardProps {
  task: ProjectTask
  milestone?: ProjectMilestone
  disabled?: boolean
  draggable?: boolean
}

function CardContent({ task, milestone, handle }: ProjectTaskCardProps & { handle?: ReactNode }) {
  return <Stack gap="3" p="4" minWidth="0">
    <Flex justify="space-between" gap="2" align="flex-start">
      <Text fontSize="sm" fontWeight="medium" color={colors.text} overflowWrap="anywhere">{task.name}</Text>
      {handle}
    </Flex>
    {task.description && <Text fontSize="xs" color={colors.textMuted} lineClamp="2">{task.description}</Text>}
    <Badge alignSelf="flex-start" maxWidth="full" variant="subtle" bg={colors.surfaceRaised} color={colors.textAccent}>
      <Text as="span" truncate>{milestone?.name ?? 'Tanpa milestone'}</Text>
    </Badge>
    <Flex justify="space-between" gap="2" wrap="wrap" align="center">
      <Text fontSize="11px" color={colors.textSubtle}>{task.dueDate ? `Due ${task.dueDate}` : 'Tanpa tenggat'}</Text>
      <Button asChild variant="ghost" size="xs" color={colors.textMuted}>
        <Link to={`/projects/${encodeURIComponent(task.projectID)}/tasks?task=${encodeURIComponent(task.taskID)}`}>View ↗</Link>
      </Button>
    </Flex>
  </Stack>
}

export function ProjectTaskCard({ draggable = false, ...props }: ProjectTaskCardProps) {
  if (draggable) return <SortableTaskCard {...props} />
  return <Box as="article" minWidth="0" bg={colors.surface} borderWidth="1px" borderColor={colors.border} borderRadius="lg">
    <CardContent {...props} />
  </Box>
}

function SortableTaskCard({ task, milestone, disabled = false }: ProjectTaskCardProps) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: task.taskID, data: { type: 'task', status: task.status }, disabled,
  })
  return <Box as="article" ref={setNodeRef} minWidth="0" bg={colors.surface} borderWidth="1px"
    borderColor={isDragging ? colors.accent : colors.border} borderRadius="lg" opacity={isDragging ? 0.3 : 1}
    style={{ transform: CSS.Transform.toString(transform), transition }}>
    <CardContent task={task} milestone={milestone} handle={
      <Button ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={`Move task ${task.name}`}
        variant="ghost" size="xs" minWidth="6" px="1" color={colors.textMuted} disabled={disabled}
        cursor={isDragging ? 'grabbing' : 'grab'} touchAction="none">⠿</Button>
    } />
  </Box>
}

// Overlay does not register a second draggable with the same taskID.
export function ProjectTaskCardPreview(props: ProjectTaskCardProps) {
  return <Box bg={colors.surface} borderWidth="1px" borderColor={colors.accent} borderRadius="lg" shadow="xl">
    <CardContent {...props} />
  </Box>
}
