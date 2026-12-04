import { Badge, Button, Card as Panel, Stack } from '@acme/ds';

interface Metric {
  id: string;
  label: string;
  value: string;
  change: string;
}

const metrics: Metric[] = [
  { id: 'active', label: 'Active projects', value: '24', change: '+3 this week' },
  { id: 'issues', label: 'Open issues', value: '118', change: '-12 this week' },
  { id: 'cycle', label: 'Median cycle time', value: '3.2 days', change: 'Flat' },
];

export function DashboardMetrics() {
  return (
    <Stack gap="space.5">
      <Stack direction="row" align="center" gap="space.2">
        <h1 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-2xl)' }}>Overview</h1>
        <Button variant="secondary" size="sm">
          Last 7 days
        </Button>
      </Stack>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        {metrics.map((m) => (
          <Panel key={m.id} title={m.label}>
            <Stack gap="space.2">
              <span style={{ fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-semibold)' }}>{m.value}</span>
              <Badge label={m.change} />
            </Stack>
          </Panel>
        ))}
      </div>
    </Stack>
  );
}
