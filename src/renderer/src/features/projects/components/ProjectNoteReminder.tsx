import { useEffect, useState } from "react";
import { matchPath, useBlocker } from "react-router";
import { useWorkspace } from "../../../app/workspace";
import type { CanvasLeaveGuard } from "../pages/ProjectDetailPage";
import CanvasLeaveDialog from "./CanvasLeaveDialog";
import ProgressNoteDialog from "./ProgressNoteDialog";

export default function ProjectNoteReminder({
  projectID,
  creating,
  onCreatingChange,
  onCreated,
  canvasGuard,
}: {
  projectID: string;
  creating: boolean;
  onCreatingChange: (open: boolean) => void;
  onCreated: () => void;
  canvasGuard: CanvasLeaveGuard | null;
}) {
  const { preferences } = useWorkspace();
  const [closing, setClosing] = useState(false);
  const [canvasApproved, setCanvasApproved] = useState(false);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    const match = matchPath("/projects/:projectId/*", nextLocation.pathname);
    return (
      Boolean(
        canvasGuard && currentLocation.pathname !== nextLocation.pathname,
      ) ||
      (preferences.noteReminder && match?.params.projectId !== projectID)
    );
  });
  const guarded = preferences.noteReminder || Boolean(canvasGuard);
  useEffect(() => {
    const unsubscribe = window.nexspace.closeGuard.onRequest(() => {
      setCanvasApproved(false);
      setClosing(true);
    });
    window.nexspace.closeGuard.setActive(guarded);
    return () => {
      unsubscribe();
      window.nexspace.closeGuard.setActive(false);
    };
  }, [guarded]);
  const leaving = closing || blocker.state === "blocked";
  const leavingProject =
    closing ||
    (blocker.state === "blocked" &&
      matchPath("/projects/:projectId/*", blocker.location.pathname)?.params
        .projectId !== projectID);
  useEffect(() => {
    if (!leaving) setCanvasApproved(false);
  }, [leaving]);
  useEffect(() => {
    // Leave element fullscreen so body-portalled save/note dialogs remain visible.
    if (leaving && document.fullscreenElement)
      void document.exitFullscreen().catch(() => {});
  }, [leaving]);
  function cancel() {
    if (closing) {
      window.nexspace.closeGuard.cancel();
      setClosing(false);
    }
    if (blocker.state === "blocked") blocker.reset();
    setCanvasApproved(false);
    onCreatingChange(false);
  }
  function proceed() {
    onCreatingChange(false);
    if (closing) {
      if (blocker.state === "blocked") blocker.reset();
      window.nexspace.closeGuard.confirm();
    } else if (blocker.state === "blocked") blocker.proceed();
  }
  function canvasResolved() {
    setCanvasApproved(true);
    if (!leavingProject || !preferences.noteReminder) proceed();
  }
  if (leaving && canvasGuard && !canvasApproved)
    return (
      <CanvasLeaveDialog
        onCancel={cancel}
        onDiscard={canvasResolved}
        onSave={async () => {
          const saved = await canvasGuard.save();
          if (saved) canvasResolved();
          return saved;
        }}
      />
    );
  return (
    <ProgressNoteDialog
      open={creating || (leaving && leavingProject && preferences.noteReminder)}
      projectID={projectID}
      reminder={leaving}
      onCancel={cancel}
      onSkip={proceed}
      onSaved={() => {
        if (leaving) proceed();
        else {
          onCreatingChange(false);
          onCreated();
        }
      }}
    />
  );
}
