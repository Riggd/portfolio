import { useState } from 'react';
import { Alert, Button, Chip, Input, Stack, Surface } from '@acme/ds';

const formats = ['CSV', 'JSON', 'PDF'] as const;
type Format = (typeof formats)[number];

export function ReportExport({ onExport }: { onExport: (format: Format, from: string, to: string) => Promise<void> }) {
  const [format, setFormat] = useState<Format>('CSV');
  const [from, setFrom] = useState('2026-11-01');
  const [to, setTo] = useState('2026-11-30');
  const [status, setStatus] = useState<'idle' | 'done' | 'error'>('idle');
  const rangeError = from > to ? 'The start date must be before the end date.' : undefined;

  const run = async () => {
    try {
      await onExport(format, from, to);
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <Surface padding="space.6">
      <Stack gap="space.4">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Export report</h2>

        {status === 'done' ? (
          <Alert intent="success" title="Export ready">
            We emailed you a download link.
          </Alert>
        ) : null}
        {status === 'error' ? (
          <Alert intent="danger" title="Export failed">
            Something went wrong on our side. Try again in a few minutes.
          </Alert>
        ) : null}

        <Stack direction="row" gap="space.2">
          {formats.map((f) => (
            <Chip key={f} label={f} selected={format === f} onToggle={() => setFormat(f)} />
          ))}
        </Stack>

        <Stack direction="row" gap="space.3">
          <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} error={rangeError} />
        </Stack>

        <Stack direction="row" gap="space.2">
          <Button variant="primary" onClick={run} disabled={Boolean(rangeError)}>
            Export
          </Button>
          <Button variant="secondary">Schedule weekly</Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
