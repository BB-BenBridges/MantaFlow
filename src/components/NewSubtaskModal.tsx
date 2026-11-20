"use client";

import { useState, useTransition } from "react";
import { Modal, TextInput, Autocomplete, Button, Stack, Group } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useRouter } from "next/navigation";
import { createSubtask } from "@/server/actions";
import { capitalizeName } from "@/lib/gantt-logic";
import { RichTextInput } from "./RichTextInput";

interface NewSubtaskModalProps {
  taskId: string;
  taskName: string;
  owners: string[];
  onClose: () => void;
}

export function NewSubtaskModal({ taskId, taskName, owners, onClose }: NewSubtaskModalProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [person, setPerson] = useState("");
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit() {
    if (!name.trim()) {
      setError("Subtask name is required");
      return;
    }
    if (!start || !end) {
      setError("Start and end dates are required");
      return;
    }
    setError(null);
    startTransition(async () => {
      await createSubtask({ taskId, name, description, person: capitalizeName(person.trim()), start, end });
      onClose();
      router.refresh();
    });
  }

  return (
    <Modal opened onClose={onClose} title={`New subtask in "${taskName}"`} size="lg">
      <Stack gap="sm">
        <TextInput
          label="Title"
          placeholder="Set up staging environment"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          error={error && !name.trim() ? error : undefined}
          data-autofocus
        />
        <RichTextInput
          label="Description"
          placeholder="Optional details about this subtask"
          value={description}
          onChange={setDescription}
        />
        <Autocomplete
          label="Responsible person"
          placeholder="Aisha Rahman"
          data={owners}
          value={person}
          onChange={setPerson}
          onBlur={() => setPerson((p) => capitalizeName(p.trim()))}
        />
        <Group grow>
          <DateInput label="Start date" value={start} onChange={setStart} valueFormat="YYYY-MM-DD" />
          <DateInput label="End date" value={end} onChange={setEnd} valueFormat="YYYY-MM-DD" />
        </Group>
        <Group justify="flex-end" mt="sm">
          <Button variant="subtle" color="gray" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={pending}>
            Create subtask
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
