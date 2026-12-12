import { useProjectForms } from "../components/ProjectFormsProvider";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useParams, useSearchParams } from "react-router";
import { Box, Button, Flex, Stack, Text } from "@chakra-ui/react";
import type {
  Project,
  ProjectMilestone,
  ProjectTask,
} from "../../../../../shared/types/project";
import ProjectMilestoneCard from "../components/ProjectMilestoneCard";
import ProjectPlanningSummary from "../components/ProjectPlanningSummary";
import { RoadmapList } from "../components/RoadmapList";
import { Kanban } from "../components/Kanban";
import { colors } from "../../../../../shared/palette";
export default function ProjectRoadmapPage() {
  const forms = useProjectForms();
  const revision = forms?.revision ?? 0;
  const { projectId } = useParams();
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "kanban" ? "kanban" : "list";
  const [busy, setBusy] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState("");
  const milestoneScroll = useRef<HTMLDivElement>(null);
  const dragScroll = useRef<{
    pointerID: number;
    x: number;
    y: number;
    left: number;
    moved: boolean;
  } | null>(null);
  const suppressCardClick = useRef(false);
  const [draggingMilestones, setDraggingMilestones] = useState(false);
  function startMilestoneDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0 || !event.isPrimary)
      return;
    suppressCardClick.current = false;
    dragScroll.current = {
      pointerID: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: event.currentTarget.scrollLeft,
      moved: false,
    };
  }
  function moveMilestoneDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragScroll.current;
    if (!drag || drag.pointerID !== event.pointerId) return;
    if (!(event.buttons & 1)) {
      endMilestoneDrag(event);
      return;
    }
    const distance = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(distance) < 6) return;
      if (Math.abs(event.clientY - drag.y) > Math.abs(distance)) {
        dragScroll.current = null;
        return;
      }
      drag.moved = true;
      suppressCardClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.style.scrollSnapType = "none";
      setDraggingMilestones(true);
    }
    event.preventDefault();
    event.currentTarget.scrollLeft = drag.left - distance;
  }
  function endMilestoneDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragScroll.current?.pointerID !== event.pointerId) return;
    dragScroll.current = null;
    setDraggingMilestones(false);
    event.currentTarget.style.scrollSnapType = "x proximity";
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }
  function scrollMilestones(direction: number) {
    const container = milestoneScroll.current;
    if (!container) return;
    const card = container.querySelector<HTMLElement>("[data-milestone-card]");
    const distance = card ? card.offsetWidth + 16 : container.clientWidth;
    container.scrollBy({
      left: direction * distance,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    async function loadRoadmap() {
      try {
        if (!projectId) throw new Error("ID project tidak tersedia.");
        const api = window.nexspace.projects;
        const [projectData, milestoneData, taskData] = await Promise.all([
          api.get(projectId),
          api.milestones.list(projectId),
          api.tasks.list(projectId),
        ]);
        if (!active) return;
        setProject(projectData);
        setMilestones(milestoneData);
        setTasks(taskData);
      } catch (error) {
        if (active)
          setError(
            error instanceof Error ? error.message : "Gagal membaca roadmap.",
          );
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadRoadmap();
    return () => {
      active = false;
    };
  }, [projectId, retry, revision]);
  const selectedMilestone = milestones.find(
    (milestone) => milestone.milestoneID === selected,
  );
  const milestoneTasks = tasks.filter(
    (task) =>
      !selectedMilestone || task.milestoneID === selectedMilestone.milestoneID,
  );
  const planned = tasks.filter((task) => task.status !== "backlog");
  const plannedCount = planned.length;
  const done = planned.filter((task) => task.status === "done").length;
  async function changeTaskStatus(
    taskID: string,
    status: ProjectTask["status"],
  ) {
    if (!projectId) throw new Error("ID project tidak tersedia.");
    setBusy(true);
    try {
      await window.nexspace.projects.tasks.update(projectId, taskID, {
        status,
      });
      setTasks(await window.nexspace.projects.tasks.list(projectId));
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <Text role="status">Loading roadmap…</Text>;
  if (error)
    return (
      <Stack gap="3">
        <Text role="alert">{error}</Text>
        <Button
          alignSelf="flex-start"
          onClick={() => setRetry((value) => value + 1)}
        >
          Try again
        </Button>
      </Stack>
    );
  if (!project) return <Text>Project tidak ditemukan.</Text>;
  return (
    <Stack gap="5" width="full" minWidth="0" mb="240px" color={colors.text}>
      <ProjectPlanningSummary
        projectName={project.name}
        plannedCount={plannedCount}
        done={done}
        error={error}
      />
      <Box marginBottom="20px">
        <Box
          as="h2"
          margin="0"
          fontSize="18px"
          fontWeight="600"
          letterSpacing="-0.3px"
        >
          Target apa yang ingin dicapai?
        </Box>
        <Box
          as="p"
          fontSize="12px"
          color={colors.textMuted}
          marginTop="8px"
          lineHeight="1.8"
        >
          Setiap milestone adalah hasil penting, dengan task sebagai pekerjaan
          untuk mencapainya. Pilih tahap untuk melihat detail.
        </Box>
      </Box>
      <Stack gap="2" minWidth="0">
        <Flex justify="flex-end" gap="2" wrap="wrap">
          <Button size="sm" onClick={() => forms?.milestone()}>
            + Add milestone
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => forms?.task(undefined, selected || null)}
          >
            + Add task
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-label="Milestone sebelumnya"
            aria-controls="milestone-scroll"
            onClick={() => scrollMilestones(-1)}
          >
            ←
          </Button>
          <Button
            size="sm"
            variant="outline"
            aria-label="Milestone berikutnya"
            aria-controls="milestone-scroll"
            onClick={() => scrollMilestones(1)}
          >
            →
          </Button>
        </Flex>
        <Box
          ref={milestoneScroll}
          id="milestone-scroll"
          overflowX="auto"
          minWidth="0"
          width="full"
          p="2"
          pb="4"
          scrollPaddingX="2"
          scrollSnapType="x proximity"
          role="region"
          aria-label="Daftar milestone"
          tabIndex={0}
          cursor={draggingMilestones ? "grabbing" : "grab"}
          userSelect="none"
          onPointerDown={startMilestoneDrag}
          onPointerMove={moveMilestoneDrag}
          onPointerUp={endMilestoneDrag}
          onPointerCancel={endMilestoneDrag}
          onLostPointerCapture={endMilestoneDrag}
          onPointerLeave={(event) => {
            if (!dragScroll.current?.moved) endMilestoneDrag(event);
          }}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            if (suppressCardClick.current && event.detail > 0) {
              event.preventDefault();
              event.stopPropagation();
              suppressCardClick.current = false;
            }
          }}
        >
          <Flex gap="4" align="stretch">
            <Box
              data-milestone-card
              flexShrink="0"
              minWidth="0"
              flexBasis={{
                base: "85%",
                md: "calc((100% - 16px) / 2)",
                xl: "calc((100% - 32px) / 3)",
              }}
              scrollSnapAlign="start"
              display="flex"
            >
              <Button
                width="full"
                height="auto"
                minHeight="150px"
                variant="outline"
                disabled={busy}
                aria-pressed={!selectedMilestone}
                borderColor={!selectedMilestone ? colors.accent : colors.border}
                onClick={() => setSelected("")}
              >
                All Milestone
              </Button>
            </Box>
            {milestones.map((milestone) => {
              return (
                <Box
                  key={milestone.milestoneID}
                  data-milestone-card
                  flexShrink="0"
                  minWidth="0"
                  flexBasis={{
                    base: "85%",
                    md: "calc((100% - 16px) / 2)",
                    xl: "calc((100% - 32px) / 3)",
                  }}
                  scrollSnapAlign="start"
                  display="flex"
                >
                  <ProjectMilestoneCard
                    milestone={milestone}
                    disabled={busy}
                    tasks={tasks}
                    selected={
                      selectedMilestone?.milestoneID === milestone.milestoneID
                    }
                    onOpen={(item) => setSelected(item.milestoneID)}
                  />
                </Box>
              );
            })}
          </Flex>
        </Box>
      </Stack>
      <Flex gap="2" role="group" aria-label="Planning view">
        {(["list", "kanban"] as const).map((mode) => (
          <Button
            key={mode}
            disabled={busy}
            aria-pressed={view === mode}
            variant={view === mode ? "solid" : "outline"}
            onClick={() =>
              setParams((current) => {
                const next = new URLSearchParams(current);
                next.set("view", mode);
                return next;
              })
            }
          >
            {mode === "list" ? "List" : "Kanban"}
          </Button>
        ))}
      </Flex>
      <Stack gap="3">
        {view === "kanban" ? (
          <Kanban
            tasks={milestoneTasks}
            allTasks={tasks}
            milestones={milestones}
            onTasksChange={setTasks}
            onBusyChange={setBusy}
          />
        ) : (
          <RoadmapList
            tasks={milestoneTasks}
            title={selectedMilestone?.name}
            description={selectedMilestone?.description}
            saving={busy}
            onStatusChange={changeTaskStatus}
          />
        )}
      </Stack>
    </Stack>
  );
}
