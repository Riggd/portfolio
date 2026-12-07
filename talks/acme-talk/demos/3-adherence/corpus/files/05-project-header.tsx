import { Badge, Button, Stack } from '@acme/ds';

interface ProjectHeaderProps {
  name: string;
  owner: string;
  updatedAgo: string;
  openIssues: number;
  onShare: () => void;
  onNewIssue: () => void;
}

export function ProjectHeader({ name, owner, updatedAgo, openIssues, onShare, onNewIssue }: ProjectHeaderProps) {
  return (
    <header
      style={{
        padding: '13px',
        borderBottom: '1px solid var(--color-border-default)',
        background: 'var(--color-surface-default)',
      }}
    >
      <Stack direction="row" align="center" gap="space.4">
        <Stack gap="space.1" style={{ flex: 1 }}>
          <Stack direction="row" align="center" gap="space.2">
            <h1 style={{ margin: 0, fontSize: 'var(--font-size-xl)' }}>{name}</h1>
            <Badge label={`${openIssues} open`} />
          </Stack>
          <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>
            Owned by {owner} · Updated {updatedAgo}
          </p>
        </Stack>
        <Button variant="secondary" onClick={onShare}>
          Share
        </Button>
        <Button variant="primary" onClick={onNewIssue}>
          New issue
        </Button>
      </Stack>
    </header>
  );
}
