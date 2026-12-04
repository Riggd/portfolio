import { Alert, Button, Stack, Surface } from '@acme/ds';

interface StorageMeterProps {
  usedGb: number;
  limitGb: number;
  onUpgrade: () => void;
}

export function StorageMeter({ usedGb, limitGb, onUpgrade }: StorageMeterProps) {
  const pct = Math.min(100, Math.round((usedGb / limitGb) * 100));
  const nearLimit = pct >= 90;

  return (
    <Surface padding="space.5">
      <Stack gap="space.3">
        <Stack direction="row" align="center" gap="space.2">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Storage</h2>
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            {usedGb} of {limitGb} GB
          </span>
        </Stack>

        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="Storage used"
          style={{
            height: 'var(--space-2)',
            borderRadius: 'var(--radius-full)',
            background: `linear-gradient(to right, var(--color-surface-inverse) ${pct}%, #EEF0F3 ${pct}%)`,
          }}
        />

        {nearLimit ? (
          <Alert intent="warning" title="Almost out of space">
            Uploads stop at {limitGb} GB. Free up space or upgrade your plan.
          </Alert>
        ) : null}

        <Stack direction="row" gap="space.2">
          <Button variant="primary" onClick={onUpgrade}>
            Upgrade storage
          </Button>
          <Button variant="secondary">Manage files</Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
