import { Stack, Flex, Text } from '@chakra-ui/react'
import { useProjectDetails } from './ProjectDetailPage'
import { colors } from '../../../../../shared/palette'

export default function ProjectOverviewPage() {
  const { details } = useProjectDetails()
  const committed = details.tasks.filter((task) => task.scope === 'committed')
  const done = committed.filter((task) => task.status === 'done').length
  return (
    <Stack gap="6">
      <Text color={colors.textSecondary}>{details.project.description || 'Belum ada deskripsi project.'}</Text>
      <Flex gap="8" wrap="wrap">
        {[
          ['Milestones', details.milestones.length], ['Tasks', details.tasks.length],
          ['Progress Notes', details.notes.length], ['Canvases', details.canvases.length],
          ['Progress', `${committed.length ? Math.round(done / committed.length * 100) : 0}%`],
        ].map(([label, value]) => <Stack key={label} gap="1">
          <Text fontSize="sm" color={colors.textMuted}>{label}</Text>
          <Text fontSize="2xl" fontWeight="semibold">{value}</Text>
        </Stack>)}
      </Flex>
    </Stack>
  )
}
