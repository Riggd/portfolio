import { useState } from 'react';
import { Alert, Badge, Button, Stack, Surface } from '@acme/ds';

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  lastUsed: string;
}

const initialKeys: ApiKey[] = [
  { id: 'k1', name: 'CI pipeline', prefix: 'acme_live_4f9a', lastUsed: 'Today' },
  { id: 'k2', name: 'Analytics export', prefix: 'acme_live_b21c', lastUsed: '12 days ago' },
];

export function ApiKeys() {
  const [keys, setKeys] = useState(initialKeys);
  const [confirming, setConfirming] = useState<ApiKey | null>(null);

  const revoke = (id: string) => {
    setKeys((prev) => prev.filter((k) => k.id !== id));
    setConfirming(null);
  };

  return (
    <Stack gap="space.5">
      <Stack direction="row" align="center" gap="space.2">
        <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>API keys</h2>
        <Button variant="primary">Create key</Button>
      </Stack>

      <Alert intent="warning" title="Keys grant full access">
        Treat keys like passwords. A new key is shown once, when you create it.
      </Alert>

      <Surface padding="space.5">
        <Stack gap="space.3">
          {keys.map((k) => (
            <Stack key={k.id} direction="row" align="center" gap="space.3">
              <span style={{ flex: 1 }}>{k.name}</span>
              <code style={{ fontFamily: 'var(--font-family-mono)', fontSize: 'var(--font-size-sm)' }}>{k.prefix}…</code>
              <Badge label={`Used ${k.lastUsed}`} />
              <Button variant="ghost" size="sm" onClick={() => setConfirming(k)}>
                Revoke
              </Button>
            </Stack>
          ))}
        </Stack>
      </Surface>

      {confirming ? (
        <div role="dialog" aria-modal="true" aria-labelledby="revoke-title">
          <Surface padding="space.6">
            <Stack gap="space.4">
              <h3 id="revoke-title" style={{ margin: 0 }}>
                Revoke “{confirming.name}”?
              </h3>
              <p style={{ margin: 0 }}>Requests using this key will fail immediately. This can’t be undone.</p>
              <Stack direction="row" gap="space.2">
                <Button variant="destructive" onClick={() => revoke(confirming.id)}>
                  Revoke key
                </Button>
                <Button variant="secondary" onClick={() => setConfirming(null)}>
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
