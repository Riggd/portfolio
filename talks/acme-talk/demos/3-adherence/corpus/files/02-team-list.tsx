import { Badge, Button, Stack, Surface } from '@acme/ds';

interface Teammate {
  id: string;
  name: string;
  role: 'Owner' | 'Editor' | 'Viewer';
  projects: number;
}

const teammates: Teammate[] = [
  { id: 't1', name: 'Amara Okafor', role: 'Owner', projects: 12 },
  { id: 't2', name: 'Lucas Ferreira', role: 'Editor', projects: 7 },
  { id: 't3', name: 'Mei Lin', role: 'Viewer', projects: 2 },
];

export function TeamList() {
  return (
    <Surface padding="space.5">
      <Stack gap="space.4">
        <Stack direction="row" align="center" gap="space.3">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Team</h2>
          <Badge label={`${teammates.length} people`} />
          <Button variant="primary" size="sm">
            Invite teammate
          </Button>
        </Stack>

        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--space-3)' }}>
          {teammates.map((t) => (
            <li key={t.id}>
              <Stack direction="row" align="center" gap="space.3">
                <span style={{ flex: 1, fontWeight: 'var(--font-weight-medium)' }}>{t.name}</span>
                <span style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
                  {t.projects} projects
                </span>
                <Badge label={t.role} />
                <Button variant="ghost" size="sm">
                  Edit role
                </Button>
              </Stack>
            </li>
          ))}
        </ul>
      </Stack>
    </Surface>
  );
}
