import { useState } from 'react';
import { Button, Input, Stack, Surface } from '@acme/ds';

const people = ['Amara Okafor', 'Lucas Ferreira', 'Mei Lin', 'Noor Haddad', 'Diego Ramos'];

export function AssigneePicker({ onSave }: { onSave: (names: string[]) => void }) {
  const [selected, setSelected] = useState<string[]>(['Mei Lin']);
  const [query, setQuery] = useState('');
  const matches = people.filter((p) => !selected.includes(p) && p.toLowerCase().includes(query.toLowerCase()));

  return (
    <Surface padding="space.5">
      <Stack gap="space.4">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Assignees</h2>

        <Stack direction="row" gap="space.2">
          {selected.map((name) => (
            <span
              key={name}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-1)',
                padding: '0 var(--space-2)',
                borderRadius: 'var(--radius-full)',
                background: 'var(--chip-bg)',
                color: 'var(--chip-fg)',
                fontSize: 'var(--font-size-sm)',
              }}
            >
              {name}
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => setSelected((prev) => prev.filter((n) => n !== name))}
                style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: 'inherit' }}
              >
                ×
              </button>
            </span>
          ))}
        </Stack>

        <Input label="Add people" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name" />
        <Stack gap="space.1">
          {matches.map((p) => (
            <Button key={p} variant="ghost" size="sm" onClick={() => setSelected((prev) => [...prev, p])}>
              {p}
            </Button>
          ))}
        </Stack>

        <Stack direction="row">
          <Button variant="primary" onClick={() => onSave(selected)}>
            Save assignees
          </Button>
        </Stack>
      </Stack>
    </Surface>
  );
}
