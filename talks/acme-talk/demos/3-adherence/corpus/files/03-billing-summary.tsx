import { Alert, Badge, Button, Stack, Surface } from '@acme/ds';

interface Plan {
  name: string;
  seats: number;
  pricePerSeat: number;
  renewsOn: string;
}

const plan: Plan = { name: 'Team', seats: 14, pricePerSeat: 12, renewsOn: 'Jan 3, 2027' };

export function BillingSummary() {
  const total = plan.seats * plan.pricePerSeat;

  return (
    <Stack gap="space.5">
      <Alert intent="warning" title="Two seats unused">
        You are paying for 14 seats and 12 are assigned.
      </Alert>

      <Surface padding="space.6">
        <Stack gap="space.4">
          <Stack direction="row" align="center" gap="space.2">
            <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>{plan.name} plan</h2>
            <Badge label="Annual" />
          </Stack>

          <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'var(--space-2) var(--space-4)', margin: 0 }}>
            <dt style={{ color: 'var(--color-text-secondary)' }}>Seats</dt>
            <dd style={{ margin: 0 }}>{plan.seats}</dd>
            <dt style={{ color: 'var(--color-text-secondary)' }}>Price per seat</dt>
            <dd style={{ margin: 0 }}>${plan.pricePerSeat}/month</dd>
            <dt style={{ color: 'var(--color-text-secondary)' }}>Renews</dt>
            <dd style={{ margin: 0 }}>{plan.renewsOn}</dd>
          </dl>

          <p style={{ margin: 0, fontSize: 'var(--font-size-xl)', fontWeight: 'var(--font-weight-semibold)', color: '#1A73E8' }}>
            ${total}/month
          </p>

          <Stack direction="row" gap="space.2">
            <Button variant="primary">Manage seats</Button>
            <Button variant="secondary">Download invoices</Button>
          </Stack>
        </Stack>
      </Surface>
    </Stack>
  );
}
