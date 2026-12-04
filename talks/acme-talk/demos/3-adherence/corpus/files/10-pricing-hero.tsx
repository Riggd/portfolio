import { Badge, Button, Stack, Surface } from '@acme/ds';

const perks = ['Unlimited projects', 'Version history', 'SSO and audit log'];

export function PricingHero({ onStartTrial }: { onStartTrial: () => void }) {
  return (
    <Surface tone="tinted" padding="space.6">
      <Stack gap="space.5" align="start">
        <Badge label="New: Business plan" />
        <h1 style={{ margin: 0, fontSize: 'var(--font-size-2xl)', color: 'var(--color-text-primary)' }}>
          Plans that grow with your team
        </h1>
        <p style={{ margin: 0, fontSize: 'var(--font-size-lg)', color: 'var(--color-text-secondary)' }}>
          Start free for 14 days. No credit card required.
        </p>

        <ul style={{ margin: 0, paddingLeft: 'var(--space-5)', display: 'grid', gap: 'var(--space-1)' }}>
          {perks.map((p) => (
            <li key={p} style={{ color: 'var(--color-text-primary)' }}>
              {p}
            </li>
          ))}
        </ul>

        <Stack direction="row" gap="space.2">
          <Button variant="primary" onClick={onStartTrial}>
            Start free trial
          </Button>
          <Button variant="secondary">Compare plans</Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
