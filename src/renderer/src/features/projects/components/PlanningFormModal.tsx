import {
  Button,
  Dialog,
  Field,
  Input,
  Portal,
  Stack,
  Text,
  Textarea,
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import type {
  ProjectMilestone,
  ProjectTask,
} from "../../../../../shared/types/project";
import { colors } from "../../../../../shared/palette";
import { NSPDropdown } from "../../../components/ui/NSPDropdown";

type Props = {
  projectID: string;
  milestones: ProjectMilestone[];
  onCancel: () => void;
  onSaved: () => void;
} & (
  | { kind: "task"; item?: ProjectTask; milestoneID?: string | null }
  | { kind: "milestone"; item?: ProjectMilestone }
);

/** Shared fields and modal for creating/editing planning items. */
export default function PlanningFormModal(props: Props) {
  const { kind, item, projectID, milestones, onCancel, onSaved } = props;
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [dueDate, setDueDate] = useState(item?.dueDate ?? "");
  const [status, setStatus] = useState(
    item?.status ?? (kind === "task" ? "backlog" : "not_started"),
  );
  const [milestoneID, setMilestoneID] = useState(
    kind === "task" ? (props.item?.milestoneID ?? props.milestoneID ?? "") : "",
  );
  const [order, setOrder] = useState(
    String(kind === "milestone" ? (props.item?.order ?? milestones.length) : 0),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const noun = kind === "task" ? "task" : "milestone";
  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy.current) return;
    setError("");
    if (!name.trim() || name.trim().length > 80) {
      setError("Name is required (maximum 80 characters).");
      return;
    }
    if (
      kind === "milestone" &&
      (!/^\d+$/.test(order) || !Number.isSafeInteger(Number(order)))
    ) {
      setError("Order must be a non-negative integer.");
      return;
    }
    busy.current = true;
    setSaving(true);
    try {
      const common = {
        name: name.trim(),
        description,
        dueDate: dueDate || null,
      };
      if (props.kind === "task") {
        const values = {
          ...common,
          status: status as ProjectTask["status"],
          milestoneID: milestoneID || null,
        };
        if (props.item)
          await window.nexspace.projects.tasks.update(
            projectID,
            props.item.taskID,
            values,
          );
        else
          await window.nexspace.projects.tasks.create({ projectID, ...values });
      } else {
        const values = {
          ...common,
          status: status as ProjectMilestone["status"],
          order: Number(order),
        };
        if (props.item)
          await window.nexspace.projects.milestones.update(
            projectID,
            props.item.milestoneID,
            values,
          );
        else
          await window.nexspace.projects.milestones.create({
            projectID,
            ...values,
          });
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : `Unable to save ${noun}.`,
      );
      return;
    } finally {
      busy.current = false;
      setSaving(false);
    }
    onSaved();
  }
  const statuses =
    kind === "task"
      ? [
          ["backlog", "Backlog"],
          ["todo", "Todo"],
          ["doing", "Doing"],
          ["done", "Done"],
        ]
      : [
          ["not_started", "Not started"],
          ["in_progress", "In progress"],
          ["completed", "Completed"],
        ];
  return (
    <Dialog.Root
      open
      placement="center"
      size="lg"
      scrollBehavior="inside"
      closeOnInteractOutside={false}
      closeOnEscape={!saving}
      onOpenChange={({ open }) => {
        if (!open && !saving) onCancel();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            bg={colors.surface}
            color={colors.text}
            borderWidth="1px"
            borderColor={colors.border}
          >
            <form onSubmit={save}>
              <Dialog.Header>
                <Dialog.Title>
                  {item ? "Edit" : "Create"} {noun}
                </Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Stack gap="4">
                  <Field.Root required>
                    <Field.Label>Name</Field.Label>
                    <Input
                      aria-label={`${noun} name`}
                      value={name}
                      maxLength={80}
                      required
                      disabled={saving}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Description</Field.Label>
                    <Textarea
                      aria-label={`${noun} description`}
                      value={description}
                      disabled={saving}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Status</Field.Label>
                    <NSPDropdown
                      aria-label={`${noun} status`}
                      value={status}
                      disabled={saving}
                      onChange={(e) =>
                        setStatus(e.target.value as typeof status)
                      }
                    >
                      {statuses.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </NSPDropdown>
                  </Field.Root>
                  {kind === "task" ? (
                    <Field.Root>
                      <Field.Label>Milestone</Field.Label>
                      <NSPDropdown
                        aria-label="Task milestone"
                        value={milestoneID}
                        disabled={saving}
                        onChange={(e) => setMilestoneID(e.target.value)}
                      >
                        <option value="">No milestone</option>
                        {milestones.map((m) => (
                          <option key={m.milestoneID} value={m.milestoneID}>
                            {m.name}
                          </option>
                        ))}
                      </NSPDropdown>
                    </Field.Root>
                  ) : (
                    <Field.Root>
                      <Field.Label>Order</Field.Label>
                      <Input
                        aria-label="Milestone order"
                        type="number"
                        min={0}
                        step={1}
                        value={order}
                        disabled={saving}
                        onChange={(e) => setOrder(e.target.value)}
                      />
                      <Field.HelperText>
                        Starts at 0. Moving a milestone updates the surrounding
                        order.
                      </Field.HelperText>
                    </Field.Root>
                  )}
                  <Field.Root>
                    <Field.Label>Due date</Field.Label>
                    <Input
                      aria-label={`${noun} due date`}
                      type="date"
                      value={dueDate}
                      disabled={saving}
                      onChange={(e) => setDueDate(e.target.value)}
                    />
                    <Field.HelperText>
                      Optional. Leave empty for no deadline.
                    </Field.HelperText>
                  </Field.Root>
                  {error && (
                    <Text role="alert" color={colors.error} fontSize="sm">
                      {error}
                    </Text>
                  )}
                </Stack>
              </Dialog.Body>
              <Dialog.Footer gap="2">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={saving}
                  onClick={onCancel}
                >
                  Cancel
                </Button>
                <Button type="submit" loading={saving}>
                  {item ? "Save changes" : `Create ${noun}`}
                </Button>
              </Dialog.Footer>
            </form>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
