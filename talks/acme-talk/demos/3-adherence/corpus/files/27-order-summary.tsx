import { Alert, Badge, Button, Stack, Surface } from '@acme/ds';

interface OrderLine {
  sku: string;
  name: string;
  qty: number;
  price: number;
}

const lines: OrderLine[] = [
  { sku: 'SEAT-TEAM', name: 'Team seats', qty: 5, price: 12 },
  { sku: 'ADDON-SSO', name: 'SSO add-on', qty: 1, price: 40 },
];

export function OrderSummary({ onConfirm, onBack }: { onConfirm: () => void; onBack: () => void }) {
  const subtotal = lines.reduce((sum, l) => sum + l.qty * l.price, 0);
  const tax = Math.round(subtotal * 0.08 * 100) / 100;

  return (
    <Stack gap="space.5">
      <Alert intent="success" title="Promo applied">
        FIRSTYEAR takes 10% off your first annual invoice.
      </Alert>

      <Surface padding="space.6">
        <Stack gap="space.4">
          <Stack direction="row" align="center" gap="space.2">
            <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Order summary</h2>
            <Badge label="Annual billing" />
          </Stack>

          {lines.map((l) => (
            <Stack key={l.sku} direction="row" gap="space.3">
              <span style={{ flex: 1 }}>
                {l.name} × {l.qty}
              </span>
              <span>${l.qty * l.price}</span>
            </Stack>
          ))}

          <Stack direction="row" gap="space.3">
            <span style={{ flex: 1, color: 'var(--color-text-secondary)' }}>Tax</span>
            <span style={{ color: 'var(--color-text-secondary)' }}>${tax}</span>
          </Stack>

          <Stack direction="row" gap="space.3">
            <strong style={{ flex: 1 }}>Total due today</strong>
            <strong>${subtotal + tax}/month</strong>
          </Stack>
        </Stack>
      </Surface>

      <Stack direction="row" gap="space.2">
        <Button variant="primary" onClick={onConfirm}>
          Confirm and pay
        </Button>
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
      </Stack>
    </Stack>
  );
}
