import { useRef, useState, type ReactNode } from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Stack,
  Text,
} from "@chakra-ui/react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type {
  ProjectMilestone,
  ProjectTask,
} from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";
import { ProjectTaskCard, ProjectTaskCardPreview } from "./ProjectTaskCard";
import { tasksInColumn, previewTaskMove } from "./kanban-order";

const columns = [
  { id: "column:backlog", status: "backlog", label: "Backlog" },
  { id: "column:todo", status: "todo", label: "Todo" },
  { id: "column:doing", status: "doing", label: "Doing" },
  { id: "column:done", status: "done", label: "Done" },
] as const;

const collisionDetection: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  const cards = hits.filter(
    (hit) =>
      args.droppableContainers.find((item) => item.id === hit.id)?.data.current
        ?.type === "task",
  );
  return args.pointerCoordinates
    ? cards.length
      ? cards
      : hits
    : closestCorners(args);
};

function KanbanColumn({
  column,
  count,
  disabled,
  children,
}: {
  column: (typeof columns)[number];
  count: number;
  disabled: boolean;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", status: column.status },
    disabled,
  });
  return (
    <Stack
      as="section"
      ref={setNodeRef}
      gap="4"
      p="3"
      flex="1"
      minWidth="230px"
      minHeight="340px"
      bg={colors.sidebar}
      borderRadius="lg"
      borderWidth="1px"
      borderColor={isOver ? colors.accent : colors.borderMuted}
      aria-label={`${column.label} column`}
    >
      <Flex align="center" justify="space-between" gap="2">
        <Heading as="h3" fontSize="sm">
          {column.label}
        </Heading>
        <Badge bg={colors.surfaceRaised} color={colors.textMuted}>
          {count}
        </Badge>
      </Flex>
      {children}
    </Stack>
  );
}

export interface KanbanProps {
  tasks: ProjectTask[];
  allTasks?: ProjectTask[];
  milestones?: ProjectMilestone[];
  onTasksChange: (tasks: ProjectTask[]) => void;
  onBusyChange?: (busy: boolean) => void;
}

export function Kanban({
  tasks: visibleTasks,
  allTasks = visibleTasks,
  milestones = [],
  onTasksChange,
  onBusyChange,
}: KanbanProps) {
  const tasks = allTasks;
  const setTasks = onTasksChange;
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeID, setActiveID] = useState<string | null>(null);
  const moving = useRef(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  async function dropTask({ active, over }: DragEndEvent) {
    setActiveID(null);
    onBusyChange?.(false);
    if (moving.current || !over || active.id === over.id) return;
    const source = tasks.find((task) => task.taskID === active.id);
    const target = tasks.find((task) => task.taskID === over.id);
    const column = columns.find((item) => item.id === over.id);
    if (!source || (!target && !column)) return;
    const status = target?.status ?? column!.status;
    const targetTasks = tasksInColumn(tasks, status).filter(
      (task) => task.taskID !== source.taskID,
    );
    let beforeTaskID: string | null = null;
    if (target) {
      const translated = active.rect.current.translated;
      const after =
        source.status === status
          ? source.order < target.order
          : translated
            ? translated.top + translated.height / 2 >
              over.rect.top + over.rect.height / 2
            : false;
      const index = targetTasks.findIndex(
        (task) => task.taskID === target.taskID,
      );
      beforeTaskID = after
        ? (targetTasks[index + 1]?.taskID ?? null)
        : target.taskID;
    }
    const previous = tasks;
    setTasks(previewTaskMove(tasks, source.taskID, status, beforeTaskID));
    moving.current = true;
    setSaving(true);
    onBusyChange?.(true);
    setError("");
    try {
      const saved = await window.nexspace.projects.tasks.move(
        source.projectID,
        source.taskID,
        { status, beforeTaskID },
      );
      setTasks(saved);
    } catch (error) {
      setTasks(previous);
      setError(
        error instanceof Error ? error.message : "Gagal menyimpan urutan task.",
      );
    } finally {
      moving.current = false;
      setSaving(false);
      onBusyChange?.(false);
    }
  }

  const activeTask = tasks.find((task) => task.taskID === activeID);
  return (
    <Stack gap="5" minWidth="0">
      {error && (
        <Text role="alert" color={colors.error}>
          {error}
        </Text>
      )}
      <Flex gap="4" align="center" justify="space-between" wrap="wrap">
        <Stack gap="1">
          <Heading as="h2" fontSize="lg">
            Kanban
          </Heading>
          <Text fontSize="sm" color={colors.textMuted}>
            Drag any part of a card to reorder or move it to another status.
          </Text>
        </Stack>
      </Flex>
      {saving && (
        <Text role="status" fontSize="xs" color={colors.textMuted}>
          Saving task order…
        </Text>
      )}
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={({ active }) => {
          setActiveID(String(active.id));
          onBusyChange?.(true);
        }}
        onDragCancel={() => {
          setActiveID(null);
          onBusyChange?.(false);
        }}
        onDragEnd={(event) => void dropTask(event)}
        accessibility={{
          screenReaderInstructions: {
            draggable:
              "Press Space to pick up a task. Use arrow keys to move it, Space to drop, or Escape to cancel.",
          },
        }}
      >
        <Box overflowX="auto" pb="3">
          <Flex gap="4" align="stretch" minWidth="1000px">
            {columns.map((column) => {
              const visible = tasksInColumn(visibleTasks, column.status);
              return (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  count={visible.length}
                  disabled={saving}
                >
                  <SortableContext
                    id={column.id}
                    items={visible.map((task) => task.taskID)}
                    strategy={verticalListSortingStrategy}
                  >
                    <Stack gap="3">
                      {visible.map((task) => (
                        <ProjectTaskCard
                          key={task.taskID}
                          task={task}
                          milestone={milestones.find(
                            (item) => item.milestoneID === task.milestoneID,
                          )}
                          disabled={saving}
                          draggable
                        />
                      ))}
                      {!visible.length && (
                        <Text py="5" fontSize="xs" color={colors.textMuted}>
                          Drop a task here
                        </Text>
                      )}
                    </Stack>
                  </SortableContext>
                </KanbanColumn>
              );
            })}
          </Flex>
        </Box>
        <DragOverlay
          adjustScale={false}
          dropAnimation={{
            duration: 240,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {activeTask && (
            <ProjectTaskCardPreview
              task={activeTask}
              milestone={milestones.find(
                (item) => item.milestoneID === activeTask.milestoneID,
              )}
            />
          )}
        </DragOverlay>
      </DndContext>
    </Stack>
  );
}

export default Kanban;
