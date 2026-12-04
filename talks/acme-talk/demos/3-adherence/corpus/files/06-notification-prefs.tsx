import { useState } from 'react';
import { Alert, Button, Chip, Stack, Surface } from '@acme/ds';

const channels = ['Email', 'Push', 'Slack', 'SMS'] as const;
type Channel = (typeof channels)[number];

const events = [
  { id: 'mention', label: 'Someone mentions you' },
  { id: 'assign', label: 'An issue is assigned to you' },
  { id: 'digest', label: 'Weekly digest' },
];

export function NotificationPrefs() {
  const [enabled, setEnabled] = useState<Record<Channel, boolean>>({ Email: true, Push: true, Slack: false, SMS: false });
  const [subscribed, setSubscribed] = useState<string[]>(['mention', 'assign']);
  const [saved, setSaved] = useState(false);

  return (
    <Stack gap="space.5">
      {saved ? (
        <Alert intent="success" title="Preferences saved">
          You will get notifications on the channels you selected.
        </Alert>
      ) : null}

      <Surface padding="space.6">
        <Stack gap="space.4">
          <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Channels</h2>
          <Stack direction="row" gap="space.2">
            {channels.map((c) => (
              <Chip
                key={c}
                label={c}
                selected={enabled[c]}
                onToggle={(next) => setEnabled((prev) => ({ ...prev, [c]: next }))}
              />
            ))}
          </Stack>
        </Stack>
      </Surface>

      <Surface padding="space.6">
        <Stack gap="space.3">
          <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Notify me when</h2>
          <Stack direction="row" gap="space.2">
            {events.map((e) => (
              <Chip
                key={e.id}
                label={e.label}
                selected={subscribed.includes(e.id)}
                onToggle={(next) =>
                  setSubscribed((prev) => (next ? [...prev, e.id] : prev.filter((id) => id !== e.id)))
                }
              />
            ))}
          </Stack>
        </Stack>
      </Surface>

      <Stack direction="row" gap="space.2">
        <Button variant="primary" onClick={() => setSaved(true)}>
          Save preferences
        </Button>
        <Button variant="secondary">Reset</Button>
      </Stack>
    </Stack>
  );
}
