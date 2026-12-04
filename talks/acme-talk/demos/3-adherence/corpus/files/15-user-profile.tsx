import { useState } from 'react';
import { Badge, Button, Input, Stack, Surface } from '@acme/ds';

interface Profile {
  name: string;
  title: string;
  email: string;
  timezone: string;
}

export function UserProfile({ initial }: { initial: Profile }) {
  const [profile, setProfile] = useState(initial);
  const update = (key: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setProfile((p) => ({ ...p, [key]: e.target.value }));

  return (
    <Surface padding="space.6">
      <Stack gap="space.5">
        <Stack direction="row" align="center" gap="space.3">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Profile</h2>
          <Badge label="Admin" />
        </Stack>

        <Stack gap="space.4" style={{ gap: 20 }}>
          <Input label="Full name" value={profile.name} onChange={update('name')} />
          <Input label="Job title" value={profile.title} onChange={update('title')} />
          <Input
            label="Email"
            type="email"
            value={profile.email}
            onChange={update('email')}
            hint="We send sign-in links here."
          />
          <Input label="Time zone" value={profile.timezone} onChange={update('timezone')} />
        </Stack>

        <Stack direction="row" gap="space.2">
          <Button variant="primary">Save profile</Button>
          <Button variant="secondary" onClick={() => setProfile(initial)}>
            Discard changes
          </Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
