import type { CSSProperties } from 'react';
import { Button, Input, Stack, Surface } from '@acme/ds';

// Theme overrides for the embeddable signup widget on partner sites.
const embedTheme = {
  '--surface-radius': 'var(--radius-lg)',
  '--button-radius': 'var(--radius-full)',
  '--button-primary-bg-hover': '#0842A0',
} as CSSProperties;

interface SignupEmbedProps {
  partnerName: string;
  onSubmit: (email: string) => void;
}

export function SignupEmbed({ partnerName, onSubmit }: SignupEmbedProps) {
  return (
    <div style={embedTheme}>
      <Surface padding="space.6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            onSubmit(String(data.get('email') ?? ''));
          }}
        >
          <Stack gap="space.4">
            <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Join {partnerName} on Acme</h2>
            <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
              Free for teams up to five people.
            </p>
            <Input label="Work email" name="email" type="email" required />
            <Stack direction="row">
              <Button variant="primary" type="submit">
                Create account
              </Button>
            </Stack>
          </Stack>
        </form>
      </Surface>
    </div>
  );
}
