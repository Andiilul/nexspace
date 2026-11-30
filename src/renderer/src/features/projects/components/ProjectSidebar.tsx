import { Box, Button, Flex, Text } from '@chakra-ui/react'
import { Link, useLocation } from 'react-router'
import { useState } from 'react'
import { useWorkspace } from '../../../app/workspace'
import { colors } from '../../../../../shared/palette'

export default function ProjectSidebar({ projectId }: { projectId: string }) {
  const { projects } = useWorkspace()
  const { pathname, search } = useLocation()
  const [expanded, setExpanded] = useState(true)
  const project = projects.find((item) => item.id === projectId)
  const base = `/projects/${encodeURIComponent(projectId)}`
  const planning = pathname === `${base}/planning`
  const requested = new URLSearchParams(search).get('view')
  const view = requested === 'kanban' || requested === 'canvas' ? requested : 'roadmap'

  function item(to: string, label: string, active: boolean, nested = false) {
    return (
      <Box asChild px="4" py="3" pl={nested ? '9' : '4'} borderRadius="lg"
        bg={active ? colors.surfaceSelected : 'transparent'}
        color={active ? colors.accent : colors.textMuted}
        _hover={{ bg: colors.surfaceHover, color: colors.text }}>
        <Link to={to} aria-current={active ? 'page' : undefined}>{label}</Link>
      </Box>
    )
  }

  return (
    <Box mt="6">
      <Box asChild display="block" px="4" py="2" color={colors.textMuted} _hover={{ color: colors.text }}>
        <Link to="/projects">← Semua project</Link>
      </Box>
      <Text px="4" mt="6" mb="3" fontSize="xs" fontWeight="bold" color={colors.textSecondary} truncate title={project?.name}>
        {project?.name ?? 'Project'}
      </Text>
      <Flex as="nav" aria-label="Project navigation" direction="column" gap="1">
        {item(`${base}/overview`, 'Overview', pathname === `${base}/overview`)}
        <Button variant="ghost" justifyContent="space-between" px="4" height="48px"
          color={planning ? colors.accent : colors.textMuted}
          aria-expanded={expanded} aria-controls="project-planning-navigation"
          onClick={() => setExpanded(!expanded)}>
          Planning <span aria-hidden="true">{expanded ? '▾' : '▸'}</span>
        </Button>
        <Flex id="project-planning-navigation" direction="column" gap="1" hidden={!expanded}>
          {item(`${base}/planning?view=roadmap`, 'Roadmap', planning && view === 'roadmap', true)}
          {item(`${base}/planning?view=kanban`, 'Kanban', planning && view === 'kanban', true)}
          {item(`${base}/planning?view=canvas`, 'Canvas', planning && view === 'canvas', true)}
        </Flex>
        {item(`${base}/directory`, 'Directory', pathname === `${base}/directory`)}
      </Flex>
    </Box>
  )
}
