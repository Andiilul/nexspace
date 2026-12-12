import { Badge, Flex, Heading, Stack, Text } from "@chakra-ui/react";
import { colors } from "../../../../../shared/palette";
import type { ProjectTask } from "../../../../../shared/types/project";
import { ProjectTaskList, type ProjectTaskListProps } from "./ProjectTaskList";

export interface RoadmapListProps {
  tasks: ProjectTask[];
  title?: string;
  description?: string;
  saving?: boolean;
  onStatusChange?: ProjectTaskListProps["onStatusChange"];
}

export function RoadmapList({
  tasks,
  title = "All Milestone",
  description,
  saving,
  onStatusChange,
}: RoadmapListProps) {
  return (
    <Stack
      as="section"
      gap="5"
      p="23px"
      borderWidth="1px"
      borderColor={colors.border}
      bg={colors.surface}
      borderRadius="10px"
    >
      <Flex align="center" justify="space-between" gap="3" wrap="wrap">
        <Heading as="h2" fontSize="lg">
          {title}
        </Heading>
        <Badge bg={colors.surfaceRaised} color={colors.textMuted}>
          {tasks.length} task
        </Badge>
      </Flex>
      {description && (
        <Text fontSize="xs" lineHeight="1.8" color={colors.textMuted}>
          Hasil yang diharapkan: {description}
        </Text>
      )}
      <Stack gap="2">
        {tasks.map((task) => (
          <ProjectTaskList
            key={task.taskID}
            task={task}
            saving={saving}
            onStatusChange={onStatusChange}
          />
        ))}
        {!tasks.length && <Text>Belum ada task pada pilihan ini.</Text>}
      </Stack>
    </Stack>
  );
}
