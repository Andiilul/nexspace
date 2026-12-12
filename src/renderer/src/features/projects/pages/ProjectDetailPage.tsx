import ProjectFormsProvider from "../components/ProjectFormsProvider";
import ProjectNoteReminder from "../components/ProjectNoteReminder";
import { Box, Heading, Text, Button, Stack } from "@chakra-ui/react";
import { Link, Outlet, useParams, useOutletContext } from "react-router";
import { useEffect, useState, useCallback } from "react";
import type { ProjectDetails } from "../../../../../shared/types/project";

export type CanvasLeaveGuard = { save: () => Promise<boolean> };
type ProjectContext = {
  details: ProjectDetails;
  refresh: () => Promise<void>;
  createNote: () => void;
  canvasGuard: CanvasLeaveGuard | null;
  setCanvasGuard: React.Dispatch<React.SetStateAction<CanvasLeaveGuard | null>>;
};
export const useProjectDetails = () => useOutletContext<ProjectContext>();

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  return <ProjectDetailContent key={projectId} projectID={projectId!} />;
}

function ProjectDetailContent({ projectID }: { projectID: string }) {
  const [canvasGuard, setCanvasGuard] = useState<CanvasLeaveGuard | null>(null);
  const [details, setDetails] = useState<ProjectDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creatingNote, setCreatingNote] = useState(false);
  const refresh = useCallback(async () => {
    setError("");
    try {
      setDetails(await window.nexspace.projects.details(projectID));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Gagal membaca project.",
      );
    } finally {
      setLoading(false);
    }
  }, [projectID]);
  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (loading) return <Text role="status">Loading project…</Text>;
  if (error)
    return (
      <Stack gap="3">
        <Text role="alert">{error}</Text>
        <Button onClick={() => void refresh()}>Try again</Button>
      </Stack>
    );

  if (!details) {
    return (
      <Box height="full">
        <Text mb="4">Project tidak ditemukan.</Text>
        <Link to="/projects">← Projects</Link>
      </Box>
    );
  }

  return (
    <ProjectFormsProvider details={details} refresh={refresh}>
      <Box height="full">
        <ProjectNoteReminder
          canvasGuard={canvasGuard}
          projectID={projectID}
          creating={creatingNote}
          onCreatingChange={setCreatingNote}
          onCreated={() => void refresh()}
        />
        <Outlet
          context={
            {
              details,
              refresh,
              canvasGuard,
              setCanvasGuard,
              createNote: () => setCreatingNote(true),
            } satisfies ProjectContext
          }
        />
      </Box>
    </ProjectFormsProvider>
  );
}
