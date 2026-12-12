import { Badge, Box } from "@chakra-ui/react";
import type { Project } from "../../../app/workspace";
import { colors } from "../../../../../shared/palette";
const statusColors = {
  Approved: {
    bg: colors.successSoft,
    color: colors.success,
  },
  Archived: {
    bg: colors.surfaceRaised,
    color: colors.textMuted,
  },
  Completed: {
    bg: colors.successSoft,
    color: colors.success,
  },
  Planning: {
    bg: colors.neutralSoft,
    color: colors.neutral,
  },
  "In progress": {
    bg: colors.warningSoft,
    color: colors.warning,
  },
} satisfies Record<
  Project["status"],
  {
    bg: string;
    color: string;
  }
>;
export default function ProjectCard({
  project,
  onOpen,
}: {
  project: Project;
  onOpen: () => void;
}) {
  return (
    <Box
      as="button"
      onClick={onOpen}
      display="block"
      textAlign="left"
      background={colors.surface}
      border="1px solid var(--nexspace-border)"
      borderRadius="11px"
      padding="23px"
      color={colors.text}
      minWidth="0"
      _hover={{
        borderColor: colors.borderAccent,
        background: colors.surfaceAccentHover,
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        marginBottom="19px"
      >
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
        <Box as="span" color={colors.textMuted} fontSize="19px">
          ↗
        </Box>
      </Box>
      <Box
        as="h3"
        margin="0"
        fontSize="14px"
        fontWeight="600"
        overflowWrap="anywhere"
      >
        {project.name}
      </Box>
      <Box
        as="p"
        color={colors.textMuted}
        fontSize="11px"
        lineHeight="1.7"
        margin="8px 0 22px"
        overflowWrap="anywhere"
      >
        {project.description}
      </Box>
      <Box
        display="flex"
        justifyContent="space-between"
        gap="10px"
        alignItems="center"
        borderTop="1px solid var(--nexspace-border-muted)"
        paddingTop="15px"
        fontSize="10px"
        color={colors.textMuted}
      >
        <span>{project.category}</span>
        <Badge {...statusColors[project.status]} variant="subtle">
          {project.status}
        </Badge>
      </Box>
    </Box>
  );
}
