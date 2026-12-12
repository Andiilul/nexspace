import { createContext, useContext, useState, type ReactNode } from "react";
import type {
  ProjectDetails,
  ProjectMilestone,
  ProjectTask,
} from "../../../../../shared/types/project";
import PlanningFormModal from "./PlanningFormModal";

type Forms = {
  revision: number;
  task: (item?: ProjectTask, milestoneID?: string | null) => void;
  milestone: (item?: ProjectMilestone) => void;
};
const Context = createContext<Forms | null>(null);
export const useProjectForms = () => useContext(Context);
type Form =
  | { kind: "task"; item?: ProjectTask; milestoneID?: string | null }
  | { kind: "milestone"; item?: ProjectMilestone };
export default function ProjectFormsProvider({
  details,
  refresh,
  children,
}: {
  details: ProjectDetails;
  refresh: () => Promise<void>;
  children: ReactNode;
}) {
  const [form, setForm] = useState<Form | null>(null);
  const [revision, setRevision] = useState(0);
  return (
    <Context.Provider
      value={{
        revision,
        task: (item, milestoneID) =>
          setForm({ kind: "task", item, milestoneID }),
        milestone: (item) => setForm({ kind: "milestone", item }),
      }}
    >
      {children}
      {form && (
        <PlanningFormModal
          key={
            form.kind === "task"
              ? (form.item?.taskID ?? "new-task")
              : (form.item?.milestoneID ?? "new-milestone")
          }
          {...form}
          projectID={details.project.projectID}
          milestones={details.milestones}
          onCancel={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            setRevision((value) => value + 1);
            void refresh();
          }}
        />
      )}
    </Context.Provider>
  );
}
