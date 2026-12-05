import { useState } from 'react';
import { Badge, Button, Chip, Input, Stack, Surface } from '@acme/ds';

export function TagEditor({ initialTags }: { initialTags: string[] }) {
  const [tags, setTags] = useState(initialTags);
  const [draft, setDraft] = useState('');
  const duplicate = tags.includes(draft.trim());

  const addTag = () => {
    const value = draft.trim();
    if (!value || duplicate) return;
    setTags((prev) => [...prev, value]);
    setDraft('');
  };

  return (
    <Surface padding="space.5">
      <Stack gap="space.4">
        <Stack direction="row" align="center" gap="space.2">
          <h2 style={{ margin: 0, flex: 1, fontSize: 'var(--font-size-lg)' }}>Tags</h2>
          <Badge label={`${tags.length}`} />
        </Stack>

        <Stack direction="row" gap="space.2">
          {tags.map((t) => (
            <Chip key={t} label={t} onRemove={() => setTags((prev) => prev.filter((x) => x !== t))} />
          ))}
        </Stack>

        <Stack direction="row" align="end" gap="space.2">
          <Input
            label="New tag"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            error={duplicate ? 'That tag already exists.' : undefined}
          />
          <Button variant="secondary" onClick={addTag} disabled={!draft.trim() || duplicate}>
            Add tag
          </Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
