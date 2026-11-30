import { Box, Heading, Text } from '@chakra-ui/react'
import { Link, Outlet, useParams } from 'react-router'
import { useWorkspace } from '../../../app/workspace'


export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const { projects } = useWorkspace()
  const project = projects.find((item) => item.id === projectId)

  if (!project) {
    return <Box><Text mb="4">Project tidak ditemukan.</Text><Link to="/projects">← Projects</Link></Box>
  }

  return (
    <Box>
      <Heading mb="6">{project.name}</Heading>
      <Outlet context={{ project }} />
    </Box>
  )
}

