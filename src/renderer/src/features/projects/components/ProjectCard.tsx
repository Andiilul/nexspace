import { Badge, Box } from "@chakra-ui/react";
import type { Project } from "../../../app/workspace";
import { colors } from "../../../../../shared/palette";

const statusColors = {
  Approved: { bg: colors.successSoft, color: colors.success },
  Archived: { bg: colors.surfaceRaised, color: colors.textMuted },
  Completed: { bg: colors.successSoft, color: colors.success },
  Planning: { bg: colors.neutralSoft, color: colors.neutral },
  "In progress": { bg: colors.warningSoft, color: colors.warning },
} satisfies Record<Project["status"], { bg: string; color: string }>;

export default function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: () => void;
}) {
  return (
    <button className="project-card" onClick={onOpen}>
      <div className="card-top">
        <Box
          as="span"
          display="grid"
          placeItems="center"
          boxSize="36px"
          borderRadius="9px"
          fontSize="23px"
          color={colors.accent}
          bg={colors.accentSoft}
        >
          ▧
        </Box>
        <span className="card-arrow">↗</span>
      </div>
      <h3>{project.name}</h3>
      <p>{project.description}</p>
      <div className="card-bottom">
        <span>{project.category}</span>
        <Badge {...statusColors[project.status]} variant="subtle">
          {project.status}
        </Badge>
      </div>
    </button>
  );
}
