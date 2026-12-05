import { Button, Input, Stack, Surface } from '@acme/ds';

interface PaymentFormProps {
  declineReason: string | null;
  onRetry: () => void;
}

export function PaymentForm({ declineReason, onRetry }: PaymentFormProps) {
  return (
    <Surface padding="space.6">
      <Stack gap="space.4">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Payment method</h2>

        {declineReason ? (
          <div
            role="alert"
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-danger-border)',
              background: 'var(--color-danger-bg)',
              color: 'var(--color-danger-fg)',
            }}
          >
            <p style={{ margin: 0, fontWeight: 'var(--font-weight-semibold)' }}>Your card was declined</p>
            <p style={{ margin: 0 }}>{declineReason} Check the details below or use another card.</p>
          </div>
        ) : null}

        <Input label="Name on card" autoComplete="cc-name" />
        <Input label="Card number" inputMode="numeric" autoComplete="cc-number" />
        <Stack direction="row" gap="space.3">
          <Input label="Expiry" placeholder="MM / YY" autoComplete="cc-exp" />
          <Input label="CVC" inputMode="numeric" autoComplete="cc-csc" />
        </Stack>

        <Stack direction="row" gap="space.2">
          <Button variant="primary" onClick={onRetry}>
            Retry payment
          </Button>
          <Button variant="secondary">Use a different card</Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
