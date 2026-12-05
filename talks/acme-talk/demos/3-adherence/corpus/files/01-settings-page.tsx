import { useState } from 'react';
import { Button, Input, Stack, Surface } from '@acme/ds';

interface Member {
  id: string;
  name: string;
  email: string;
}

const members: Member[] = [
  { id: 'm1', name: 'Priya Natarajan', email: 'priya@example.com' },
  { id: 'm2', name: 'Jonas Weber', email: 'jonas@example.com' },
];

export function TeamSettingsPage() {
  const [workspaceName, setWorkspaceName] = useState('Acme Studio');
  const [pendingRemoval, setPendingRemoval] = useState<Member | null>(null);

  return (
    <Stack gap="space.6">
      <h1 style={{ margin: 0, fontSize: 'var(--font-size-2xl)' }}>Team settings</h1>

      <Surface padding="space.6">
        <Stack gap="space.4">
          <Input
            label="Workspace name"
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            hint="Shown in invites and the sidebar."
          />
          <Stack direction="row" gap="space.2">
            <Button variant="primary">Save changes</Button>
            <Button variant="secondary">Cancel</Button>
          </Stack>
        </Stack>
      </Surface>

      <Surface padding="space.6">
        <Stack gap="space.3">
          <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Members</h2>
          {members.map((m) => (
            <Stack key={m.id} direction="row" align="center" gap="space.3">
              <span style={{ flex: 1 }}>{m.name}</span>
              <span style={{ color: 'var(--color-text-secondary)' }}>{m.email}</span>
              <Button variant="ghost" size="sm" onClick={() => setPendingRemoval(m)}>
                Remove
              </Button>
            </Stack>
          ))}
        </Stack>
      </Surface>

      {pendingRemoval ? (
        <div role="dialog" aria-modal="true" aria-labelledby="remove-title">
          <Surface padding="space.6">
            <Stack gap="space.4">
              <h2 id="remove-title" style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>
                Remove {pendingRemoval.name}?
              </h2>
              <p style={{ margin: 0 }}>They lose access to every project in this workspace immediately.</p>
              <Stack direction="row" gap="space.2">
                <Button variant="primary" onClick={() => setPendingRemoval(null)}>
                  Remove member
                </Button>
                <Button variant="secondary" onClick={() => setPendingRemoval(null)}>
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </Surface>
        </div>
      ) : null}
    </Stack>
  );
}
