import { useEffect, useState } from 'react';
import { matchPath, useBlocker } from 'react-router';
import ProgressNoteDialog from './ProgressNoteDialog';

export default function ProjectNoteReminder({ projectID, creating, onCreatingChange, onCreated }: {
  projectID: string; creating: boolean; onCreatingChange: (open: boolean) => void; onCreated: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const blocker = useBlocker(({ nextLocation }) => {
    const match = matchPath('/projects/:projectId/*', nextLocation.pathname);
    return match?.params.projectId !== projectID;
  });
  useEffect(() => {
    const unsubscribe = window.nexspace.closeGuard.onRequest(() => setClosing(true));
    window.nexspace.closeGuard.setActive(true);
    return () => { unsubscribe(); window.nexspace.closeGuard.setActive(false); };
  }, []);
  const leaving = closing || blocker.state === 'blocked';
  function cancel() {
    if (closing) { window.nexspace.closeGuard.cancel(); setClosing(false); }
    if (blocker.state === 'blocked') blocker.reset();
    onCreatingChange(false);
  }
  function proceed() {
    onCreatingChange(false);
    if (closing) {
      if (blocker.state === 'blocked') blocker.reset();
      window.nexspace.closeGuard.confirm();
    } else if (blocker.state === 'blocked') blocker.proceed();
  }
  return <ProgressNoteDialog open={creating || leaving} projectID={projectID} reminder={leaving}
    onCancel={cancel} onSkip={proceed} onSaved={() => {
      if (leaving) proceed(); else { onCreatingChange(false); onCreated(); }
    }} />;
}
