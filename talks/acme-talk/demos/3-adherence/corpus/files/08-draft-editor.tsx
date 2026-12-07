import { useState } from 'react';
import { Button, Input, Stack, Surface } from '@acme/ds';

type SaveState = 'idle' | 'saving' | 'draft';

export function DraftEditor() {
  const [title, setTitle] = useState('Q1 roadmap');
  const [body, setBody] = useState('');
  const [state, setState] = useState<SaveState>('idle');

  const saveDraft = () => {
    setState('saving');
    window.setTimeout(() => setState('draft'), 400);
  };

  return (
    <Surface padding="space.6">
      <Stack gap="space.4">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />

        <Input
          label="Summary"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          hint="One line. Shown in the roadmap list."
        />

        <Stack direction="row" align="center" gap="space.3">
          <Button variant="primary">Publish</Button>
          <Button variant="secondary" onClick={saveDraft} disabled={state === 'saving'}>
            Save draft
          </Button>
          {state === 'draft' ? (
            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-feedback-success-fg)' }}>
              Saved as draft
            </span>
          ) : null}
        </Stack>
      </Stack>
    </Surface>
  );
}
