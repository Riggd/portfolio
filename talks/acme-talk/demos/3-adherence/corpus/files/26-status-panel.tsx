import { Badge, Button, Stack, Surface } from '@acme/ds';

interface Service {
  id: string;
  name: string;
  uptime: string;
  note: string;
}

const services: Service[] = [
  { id: 'api', name: 'Public API', uptime: '99.98%', note: 'All requests normal' },
  { id: 'web', name: 'Web app', uptime: '99.95%', note: 'Deploy at 09:40 UTC' },
  { id: 'jobs', name: 'Background jobs', uptime: '99.90%', note: 'Queue depth normal' },
];

function ServiceRow({ service }: { service: Service }) {
  return (
    <Stack direction="row" align="center" gap="space.3">
      <span style={{ flex: 1, fontWeight: 'var(--font-weight-medium)' }}>{service.name}</span>
      <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{service.note}</span>
      <Badge label={service.uptime} />
    </Stack>
  );
}

function ServiceList({ items }: { items: Service[] }) {
  return (
    <Stack gap="space.3">
      {items.map((s) => (
        <ServiceRow key={s.id} service={s} />
      ))}
    </Stack>
  );
}

export function StatusPanel() {
  return (
    <Stack gap="space.4">
      <Stack direction="row" align="center" gap="space.2">
        <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>System status</h2>
        <Button variant="ghost" size="sm">
          Subscribe to updates
        </Button>
      </Stack>
      <Surface tone="tinted" padding="space.5">
        <ServiceList items={services} />
      </Surface>
    </Stack>
  );
}
