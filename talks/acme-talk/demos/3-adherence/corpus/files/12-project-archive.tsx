import { useState } from 'react';
import { Alert, Button, Stack, Surface } from '@acme/ds';

interface ProjectArchiveProps {
  projectName: string;
  onArchive: () => Promise<void>;
}

export function ProjectArchive({ projectName, onArchive }: ProjectArchiveProps) {
  const [archived, setArchived] = useState(false);
  const [busy, setBusy] = useState(false);

  const archive = async () => {
    setBusy(true);
    await onArchive();
    setBusy(false);
    setArchived(true);
  };

  if (archived) {
    return (
      <Alert intent="success" title="Project archived">
        {projectName} is hidden from the sidebar. Restore it any time from Settings → Archived projects.
      </Alert>
    );
  }

  return (
    <Surface padding="space.6">
      <Stack gap="space.3">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Archive this project</h2>
        <p style={{ margin: 0 }}>
          Archiving hides {projectName} from the sidebar and search. Nothing is deleted: issues, files and history are
          kept, and you can restore the project at any time.
        </p>
        <Stack direction="row" gap="space.2">
          <Button variant="destructive" onClick={archive} disabled={busy}>
            Archive project
          </Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
