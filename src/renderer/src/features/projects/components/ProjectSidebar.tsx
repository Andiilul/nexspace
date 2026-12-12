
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
  FiChevronLeft,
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
  onToggleCollapsed?: () => void;
}

export default function ProjectSidebar({
  projectId,
  collapsed = false,
  onToggleCollapsed,
}: ProjectSidebarProps) {
  const [expanded, setExpanded] = useState(true);
  const planningID = useId();
  const base = `/projects/${encodeURIComponent(projectId)}`;

  function item(
    to: string,
    label: string,
    icon: IconType,
    nested = false,
  ) {
    return (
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
        <NavLink
          to={to}
          aria-label={label}
          title={collapsed ? label : undefined}
        >
          <Icon
            as={icon}
            boxSize="5"
            flexShrink="0"
            aria-hidden="true"
          />
          {!collapsed && (
            <Text as="span" overflowWrap="anywhere">
              {label}
            </Text>
          )}
        </NavLink>
      </Box>
    );
  }

  return (
    <Stack
      mt={{ base: "4", md: "8" }}
      gap="3"
      minWidth="0"
      width="full"
      height="full"
      position="relative"
      overflow="visible"
    >
      {/* Collapse / Expand Button */}
      {onToggleCollapsed && (<Button
        position="absolute"
        right="-3.5"
        top="50%"
        transform="translateY(-50%)"
        zIndex="20"
        variant="ghost"
        width="7"
        height="7"
        minWidth="7"
        padding="0"
        borderRadius="full"
        bg={colors.surface}
        color={colors.textMuted}
        boxShadow="sm"
        _hover={{
          bg: colors.surfaceHover,
          color: colors.text,
        }}
        aria-label={
          collapsed
            ? "Expand project sidebar"
            : "Minimize project sidebar"
        }
        onClick={onToggleCollapsed}
      >
        <Icon
          as={collapsed ? FiChevronRight : FiChevronLeft}
          boxSize="3.5"
        />
      </Button>
      )}

      {/* Back to Projects */}
      <Box
        asChild
        display="flex"
        alignItems="center"
        gap="3"
        px={collapsed ? "0" : "4"}
        py="2"
        justifyContent={collapsed ? "center" : "flex-start"}
        color={colors.textMuted}
        _hover={{ color: colors.text }}
      >
        <Link
          to="/projects"
          aria-label="Back to projects"
          title={collapsed ? "Back to projects" : undefined}
        >
          <Icon
            as={FiArrowLeft}
            boxSize="5"
            aria-hidden="true"
          />
          {!collapsed && <Text as="span">Back</Text>}
        </Link>
      </Box>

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
            onClick={() => setExpanded(!expanded)}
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

        <Flex
          id={planningID}
          direction="column"
          gap="1"
          display={collapsed || expanded ? "flex" : "none"}
        >
          {item(
            `${base}/planning/roadmap`,
            "Roadmap",
            FiMap,
            true,
          )}
          {item(
            `${base}/planning/canvas`,
            "Canvas",
            FiPenTool,
            true,
          )}
        </Flex>

        {item(`${base}/progress-notes`, "Progress Notes", FiEdit3)}
        {item(`${base}/directory`, "Directory", FiFolder)}
        {item(`${base}/source-control`, "Source Control", FiGitBranch)}
        {item(`${base}/settings`, "Settings", FiSettings)}
      </Flex>
    </Stack>
  );
}
