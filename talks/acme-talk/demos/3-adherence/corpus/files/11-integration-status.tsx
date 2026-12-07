import { Badge, Button, Stack, Surface } from '@acme/ds';

interface Integration {
  id: string;
  name: string;
  connected: boolean;
  lastSync: string | null;
}

const integrations: Integration[] = [
  { id: 'gh', name: 'GitHub', connected: true, lastSync: '4 min ago' },
  { id: 'sl', name: 'Slack', connected: true, lastSync: '1 h ago' },
  { id: 'jr', name: 'Jira', connected: false, lastSync: null },
];

function StatusDot({ connected }: { connected: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: 'var(--space-2)',
        height: 'var(--space-2)',
        borderRadius: 'var(--radius-full)',
        background: connected ? 'var(--color-action-primary-bg)' : 'var(--color-border-strong)',
      }}
    />
  );
}

export function IntegrationStatus() {
  return (
    <Surface padding="space.5">
      <Stack gap="space.4">
        <Stack direction="row" align="center" gap="space.2">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Integrations</h2>
          <Badge label={`${integrations.filter((i) => i.connected).length} connected`} />
        </Stack>
        {integrations.map((i) => (
          <Stack key={i.id} direction="row" align="center" gap="space.3">
            <StatusDot connected={i.connected} />
            <span style={{ flex: 1 }}>{i.name}</span>
            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              {i.connected ? `Connected · synced ${i.lastSync}` : 'Not connected'}
            </span>
            <Button variant={i.connected ? 'ghost' : 'secondary'} size="sm">
              {i.connected ? 'Settings' : 'Connect'}
            </Button>
          </Stack>
        ))}
      </Stack>
    </Surface>
  );
}
