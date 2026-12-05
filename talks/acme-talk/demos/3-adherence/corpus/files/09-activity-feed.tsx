import { Badge, Button, Stack, Surface } from '@acme/ds';

interface Activity {
  id: string;
  actor: string;
  action: string;
  target: string;
  when: string;
  kind: 'comment' | 'status' | 'upload';
}

const activity: Activity[] = [
  { id: 'a1', actor: 'Noor', action: 'commented on', target: 'Checkout redesign', when: '2m ago', kind: 'comment' },
  { id: 'a2', actor: 'Diego', action: 'moved', target: 'Billing API to Done', when: '1h ago', kind: 'status' },
  { id: 'a3', actor: 'Hana', action: 'uploaded', target: 'onboarding-v3.fig', when: '3h ago', kind: 'upload' },
];

const kindLabel: Record<Activity['kind'], string> = {
  comment: 'Comment',
  status: 'Status',
  upload: 'File',
};

export function ActivityFeed() {
  return (
    <Surface padding="space.5">
      <Stack gap="space.4">
        <Stack direction="row" align="center" gap="space.2">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Recent activity</h2>
          <Button variant="ghost" size="sm">
            Mark all read
          </Button>
        </Stack>

        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-3)' }}>
          {activity.map((a) => (
            <li key={a.id}>
              <Stack direction="row" align="center" gap="space.3">
                <Badge label={kindLabel[a.kind]} />
                <span style={{ flex: 1 }}>
                  <strong>{a.actor}</strong> {a.action} {a.target}
                </span>
                <time style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{a.when}</time>
              </Stack>
            </li>
          ))}
        </ol>

        <Button variant="secondary">View all activity</Button>
      </Stack>
    </Surface>
  );
}
