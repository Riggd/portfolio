import { useState } from 'react';
import { Alert, Button, Stack, Surface } from '@acme/ds';

interface DangerZoneProps {
  projectName: string;
  onTransfer: () => void;
  onDelete: () => void;
}

export function DangerZone({ projectName, onTransfer, onDelete }: DangerZoneProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <Surface padding="space.6">
      <Stack gap="space.5">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Danger zone</h2>

        <Stack direction="row" align="center" gap="space.3">
          <Stack gap="space.1" style={{ flex: 1 }}>
            <strong>Transfer ownership</strong>
            <span style={{ color: 'var(--color-text-secondary)' }}>Move {projectName} to another workspace.</span>
          </Stack>
          <Button variant="secondary" onClick={onTransfer}>
            Transfer
          </Button>
        </Stack>

        <Stack direction="row" align="center" gap="space.3">
          <Stack gap="space.1" style={{ flex: 1 }}>
            <strong>Delete project</strong>
            <span style={{ color: 'var(--color-text-secondary)' }}>Removes all issues, files and history.</span>
          </Stack>
          <Button variant="secondary" onClick={() => setConfirming(true)}>
            Delete…
          </Button>
        </Stack>

        {confirming ? (
          <Stack gap="space.3">
            <Alert intent="danger" title={`Delete ${projectName}?`}>
              Everything in this project is permanently deleted. This can’t be undone.
            </Alert>
            <Stack direction="row" gap="space.2">
              <Button variant="primary" onClick={onDelete}>
                Delete project
              </Button>
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Keep project
              </Button>
            </Stack>
          </Stack>
        ) : null}
      </Stack>
    </Surface>
  );
}
