import { Badge, Button, Stack, Surface } from '@acme/ds';

type UploadState = 'done' | 'uploading' | 'failed';

interface Upload {
  id: string;
  name: string;
  sizeMb: number;
  state: UploadState;
}

const uploads: Upload[] = [
  { id: 'u1', name: 'brand-guidelines.pdf', sizeMb: 4.2, state: 'done' },
  { id: 'u2', name: 'launch-video.mp4', sizeMb: 212, state: 'uploading' },
  { id: 'u3', name: 'customer-list.csv', sizeMb: 0.8, state: 'failed' },
];

const stateText: Record<UploadState, { label: string; color: string }> = {
  done: { label: 'Uploaded', color: 'var(--color-feedback-success-fg)' },
  uploading: { label: 'Uploading…', color: 'var(--color-text-secondary)' },
  failed: { label: 'Upload failed', color: 'var(--color-brand-primary)' },
};

export function UploadStatus({ onRetry }: { onRetry: (id: string) => void }) {
  return (
    <Surface padding="space.5">
      <Stack gap="space.4">
        <Stack direction="row" align="center" gap="space.2">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Uploads</h2>
          <Badge label={`${uploads.length} files`} />
        </Stack>
        {uploads.map((u) => (
          <Stack key={u.id} direction="row" align="center" gap="space.3">
            <span style={{ flex: 1 }}>{u.name}</span>
            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{u.sizeMb} MB</span>
            <span style={{ fontSize: 'var(--font-size-sm)', color: stateText[u.state].color }}>{stateText[u.state].label}</span>
            {u.state === 'failed' ? (
              <Button variant="ghost" size="sm" onClick={() => onRetry(u.id)}>
                Retry
              </Button>
            ) : null}
          </Stack>
        ))}
      </Stack>
    </Surface>
  );
}
