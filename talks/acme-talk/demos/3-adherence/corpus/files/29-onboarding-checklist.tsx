import { Badge, Button, Stack, Surface } from '@acme/ds';

interface Step {
  id: string;
  title: string;
  detail: string;
  done: boolean;
}

const steps: Step[] = [
  { id: 'profile', title: 'Complete your profile', detail: 'Add a photo and your role.', done: true },
  { id: 'invite', title: 'Invite your team', detail: 'Projects work better together.', done: true },
  { id: 'project', title: 'Create your first project', detail: 'Start from a template or a blank board.', done: false },
  { id: 'connect', title: 'Connect GitHub', detail: 'Link pull requests to issues automatically.', done: false },
];

export function OnboardingChecklist({ onStart }: { onStart: (id: string) => void }) {
  const remaining = steps.filter((s) => !s.done).length;

  return (
    <Surface padding="space.5">
      <Stack gap="space.4">
        <Stack direction="row" align="center" gap="space.2">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Get started</h2>
          <Badge label={`${remaining} left`} />
        </Stack>

        {steps.map((s) => (
          <Stack key={s.id} direction="row" align="center" gap="space.3">
            <Stack gap="space.1" style={{ flex: 1 }}>
              <span
                style={{
                  fontWeight: 'var(--font-weight-medium)',
                  textDecoration: s.done ? 'line-through' : 'none',
                }}
              >
                {s.title}
              </span>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{s.detail}</span>
            </Stack>
            {s.done ? (
              <Badge label="Done" />
            ) : (
              <Button variant="secondary" size="sm" onClick={() => onStart(s.id)}>
                Start
              </Button>
            )}
          </Stack>
        ))}
      </Stack>
    </Surface>
  );
}
