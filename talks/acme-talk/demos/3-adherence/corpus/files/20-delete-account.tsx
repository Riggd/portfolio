import { useState } from 'react';
import { Alert, Button, Input, Stack, Surface } from '@acme/ds';

export function DeleteAccount({ email, onDelete }: { email: string; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const matches = typed.trim() === email;

  return (
    <Surface padding="space.6">
      <Stack gap="space.4">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Delete account</h2>
        <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
          Permanently delete your account and everything in it. This can’t be undone.
        </p>

        {!open ? (
          <Stack direction="row">
            <Button variant="secondary" onClick={() => setOpen(true)}>
              Delete my account…
            </Button>
          </Stack>
        ) : (
          <Stack gap="space.4">
            <Alert intent="danger" title="This is permanent">
              Your projects, files and comments are deleted for everyone. We can’t restore them.
            </Alert>
            <Input
              label={`Type ${email} to confirm`}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
            />
            <Stack direction="row" gap="space.2">
              <Button variant="destructive" disabled={!matches} onClick={onDelete}>
                Delete account permanently
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setOpen(false);
                  setTyped('');
                }}
              >
                Cancel
              </Button>
            </Stack>
          </Stack>
        )}
      </Stack>
    </Surface>
  );
}
