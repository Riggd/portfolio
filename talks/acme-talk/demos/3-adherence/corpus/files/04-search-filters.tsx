import { useState } from 'react';
import { Badge, Button, Input, Stack } from '@acme/ds';

const allStatuses = ['Open', 'In review', 'Blocked', 'Done'] as const;
type Status = (typeof allStatuses)[number];

export function SearchFilters({ onSearch }: { onSearch: (q: string, statuses: Status[]) => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Status[]>(['Open', 'Blocked']);

  const remove = (s: Status) => setActive((prev) => prev.filter((x) => x !== s));
  const add = (s: Status) => setActive((prev) => (prev.includes(s) ? prev : [...prev, s]));

  return (
    <Stack gap="space.4">
      <Input label="Search issues" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Title or ID" />

      <Stack direction="row" gap="space.2" align="center">
        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>Status:</span>
        {active.map((s) => (
          <Badge
            key={s}
            label={`${s} ×`}
            role="button"
            tabIndex={0}
            aria-label={`Remove ${s} filter`}
            onClick={() => remove(s)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') remove(s);
            }}
          />
        ))}
      </Stack>

      <Stack direction="row" gap="space.2">
        {allStatuses
          .filter((s) => !active.includes(s))
          .map((s) => (
            <Button key={s} variant="ghost" size="sm" onClick={() => add(s)}>
              + {s}
            </Button>
          ))}
      </Stack>

      <Stack direction="row" gap="space.2">
        <Button variant="primary" onClick={() => onSearch(query, active)}>
          Search
        </Button>
        <Button variant="secondary" onClick={() => setActive([])}>
          Clear filters
        </Button>
      </Stack>
    </Stack>
  );
}
