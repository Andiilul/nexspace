import { NSPTooltip } from "../../../components/ui/NSPTooltip";
import { Box, Button, Flex, Icon, Stack, Text } from "@chakra-ui/react";
import { Link, NavLink } from "react-router";
import { useId, useState } from "react";
import type { IconType } from "react-icons";
import {
  FiSettings,
  FiGitBranch,
  FiArrowLeft,
  FiCheckSquare,
  FiChevronDown,
  FiChevronRight,
  FiColumns,
  FiEdit3,
  FiFolder,
  FiGrid,
  FiMap,
  FiPenTool,
} from "react-icons/fi";
import { colors } from "../../../../../shared/palette";

interface ProjectSidebarProps {
  projectId: string;
  collapsed?: boolean;
}

export default function ProjectSidebar({
  projectId,
  collapsed = false,
}: ProjectSidebarProps) {
  const [expanded, setExpanded] = useState(true);
  const planningID = useId();
  const base = `/projects/${encodeURIComponent(projectId)}`;

  function item(to: string, label: string, icon: IconType, nested = false) {
    return (
      <NSPTooltip content={label} disabled={!collapsed}>
        <Box
          asChild
          display="flex"
          alignItems="center"
          gap="3"
          minWidth="0"
          justifyContent={collapsed ? "center" : "flex-start"}
          px={collapsed ? "0" : "4"}
          py="3"
          pl={collapsed ? "0" : nested ? "7" : "4"}
          minHeight="44px"
          borderRadius="lg"
          color={colors.textMuted}
          _currentPage={{
            bg: colors.surfaceSelected,
            color: colors.accent,
          }}
          _hover={{
            bg: colors.surfaceHover,
            color: colors.text,
          }}
        >
          <NavLink to={to} aria-label={label}>
            <Icon as={icon} boxSize="5" flexShrink="0" aria-hidden="true" />

            {!collapsed && (
              <Text as="span" overflowWrap="anywhere">
                {label}
              </Text>
            )}
          </NavLink>
        </Box>
      </NSPTooltip>
    );
  }

  return (
    <Flex width="full" height="full" minWidth="0" minHeight="0">
      <Stack mt={{ base: "4", md: "8" }} gap="3" minWidth="0" width="full">
        {/* Back to Projects */}
        <NSPTooltip content="Back to projects" disabled={!collapsed}>
          <Box
            asChild
            display="flex"
            alignItems="center"
            gap="3"
            px={collapsed ? "0" : "4"}
            py="2"
            justifyContent={collapsed ? "center" : "flex-start"}
            color={colors.textMuted}
            _hover={{
              color: colors.text,
            }}
          >
            <Link to="/projects" aria-label="Back to projects">
              <Icon as={FiArrowLeft} boxSize="5" aria-hidden="true" />

              {!collapsed && <Text as="span">Back</Text>}
            </Link>
          </Box>
        </NSPTooltip>

        {/* Project Navigation */}
        <Flex
          as="nav"
          aria-label="Project navigation"
          direction="column"
          gap="1"
        >
          {item(`${base}/overview`, "Overview", FiGrid)}
          {item(`${base}/tasks`, "Tasks", FiCheckSquare)}

          {/* Planning */}
          {!collapsed && (
            <Button
              variant="ghost"
              justifyContent="space-between"
              px="4"
              height="48px"
              color={colors.textMuted}
              aria-expanded={expanded}
              aria-controls={planningID}
              onClick={() => setExpanded((prev) => !prev)}
            >
              <Flex as="span" align="center" gap="3">
                <Icon as={FiColumns} boxSize="5" />
                Planning
              </Flex>

              <Icon
                as={expanded ? FiChevronDown : FiChevronRight}
                aria-hidden="true"
              />
            </Button>
          )}

          {/* Planning Submenu */}
          <Flex
            id={planningID}
            direction="column"
            gap="1"
            display={collapsed || expanded ? "flex" : "none"}
          >
            {item(`${base}/planning/roadmap`, "Roadmap", FiMap, true)}

            {item(`${base}/planning/canvas`, "Canvas", FiPenTool, true)}
          </Flex>

          {item(`${base}/progress-notes`, "Progress Notes", FiEdit3)}

          {item(`${base}/directory`, "Directory", FiFolder)}

          {item(`${base}/source-control`, "Source Control", FiGitBranch)}

          {item(`${base}/settings`, "Settings", FiSettings)}
        </Flex>
      </Stack>
    </Flex>
  );
}
