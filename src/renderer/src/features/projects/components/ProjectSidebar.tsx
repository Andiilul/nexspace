import { Box, Button, Flex, Stack, Text } from "@chakra-ui/react";
import { Link, NavLink } from "react-router";
import { useState } from "react";
import { useWorkspace } from "../../../app/workspace";
import { colors } from "../../../../../shared/palette";

export default function ProjectSidebar({ projectId }: { projectId: string }) {
	const { projects } = useWorkspace();
	const [expanded, setExpanded] = useState(true);
	const project = projects.find((item) => item.id === projectId);
	const base = `/projects/${encodeURIComponent(projectId)}`;

	function item(to: string, label: string, nested = false) {
		return (
			<Box
				asChild
				px="4"
				py="3"
				pl={nested ? "9" : "4"}
				borderRadius="lg"
				color={colors.textMuted}
				_currentPage={{ bg: colors.surfaceSelected, color: colors.accent }}
				_hover={{ bg: colors.surfaceHover, color: colors.text }}
			>
				<NavLink to={to}>{label}</NavLink>
			</Box>
		);
	}

	return (
		<Stack mt="12" gap={"12px"}>
			<Box
				asChild
				display="block"
				px="4"
				py="2"
				color={colors.textMuted}
				_hover={{ color: colors.text }}
			>
				<Link to="/projects">← Back</Link>
			</Box>
			<Flex as="nav" aria-label="Project navigation" direction="column" gap="1">
				{item(`${base}/overview`, "Overview")}
				<Button
					variant="ghost"
					justifyContent="space-between"
					px="4"
					height="48px"
					color={colors.textMuted}
					aria-expanded={expanded}
					aria-controls="project-planning-navigation"
					onClick={() => setExpanded(!expanded)}
				>
					Planning <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>
				</Button>
				<Flex
					id="project-planning-navigation"
					direction="column"
					gap="1"
					hidden={!expanded}
				>
					{item(`${base}/planning/roadmap`, "Roadmap", true)}
					{item(`${base}/planning/kanban`, "Kanban", true)}
					{item(`${base}/planning/canvas`, "Canvas", true)}
				</Flex>
				{item(`${base}/progress-notes`, "Progress Notes")}
				{item(`${base}/directory`, "Directory")}
			</Flex>
		</Stack>
	);
}
