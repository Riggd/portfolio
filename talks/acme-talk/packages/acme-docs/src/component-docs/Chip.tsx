import { useState } from 'react';
import { Chip, Input, Stack } from '@acme/ds';
import type { ComponentDoc } from '../types';

function StatusFilters() {
  const [selected, setSelected] = useState<string[]>(['Open']);
  const options = ['Open', 'In review', 'Closed'];

  return (
    <Stack direction="row" gap="space.2" role="group" aria-label="Filter by status">
      {options.map((option) => (
        <Chip
          key={option}
          label={option}
          selected={selected.includes(option)}
          onToggle={(isSelected) =>
            setSelected((current) =>
              isSelected ? [...current, option] : current.filter((value) => value !== option),
            )
          }
        />
      ))}
    </Stack>
  );
}

function RemovableTags() {
  const [tags, setTags] = useState(['Design', 'Research', 'Q3']);

  return (
    <Stack direction="row" gap="space.2">
      {tags.map((tag) => (
        <Chip key={tag} label={tag} onRemove={() => setTags((current) => current.filter((t) => t !== tag))} />
      ))}
    </Stack>
  );
}

function AssigneePicker() {
  const [assignees, setAssignees] = useState(['Priya Shah', 'Marco Diaz']);

  return (
    <Stack gap="space.2">
      <Input label="Assignees" placeholder="Search people" />
      <Stack direction="row" gap="space.2" role="list" aria-label="Selected assignees">
        {assignees.map((name) => (
          <Chip
            key={name}
            role="listitem"
            label={name}
            onRemove={() => setAssignees((current) => current.filter((n) => n !== name))}
          />
        ))}
      </Stack>
    </Stack>
  );
}

export const doc: ComponentDoc = {
  name: 'Chip',
  status: 'stable',
  summary:
    'Compact, removable or selectable item: filters, tags and multi-select values. Passing selected makes it a toggle; passing onRemove adds a remove button.',
  usage: {
    when: [
      'Filter chips the user can switch on and off (selected + onToggle).',
      'Tags the user can remove (onRemove).',
      'Values picked in a multi-select field (onRemove).',
    ],
    whenNot: [
      'Read-only counts or status labels: use Badge.',
      'Triggering an action such as Save or Delete: use Button.',
      'Never hand-build pill-shaped divs or spans for tags or filters.',
    ],
  },
  examples: [
    {
      title: 'Filter chips (selectable)',
      description: 'Setting selected renders a toggle button with aria-pressed.',
      render: () => <StatusFilters />,
      code: `function StatusFilters() {
  const [selected, setSelected] = useState<string[]>(['Open']);
  const options = ['Open', 'In review', 'Closed'];

  return (
    <Stack direction="row" gap="space.2" role="group" aria-label="Filter by status">
      {options.map((option) => (
        <Chip
          key={option}
          label={option}
          selected={selected.includes(option)}
          onToggle={(isSelected) =>
            setSelected((current) =>
              isSelected ? [...current, option] : current.filter((value) => value !== option),
            )
          }
        />
      ))}
    </Stack>
  );
}`,
    },
    {
      title: 'Removable tags',
      description: 'onRemove adds a remove button labelled "Remove <label>".',
      render: () => <RemovableTags />,
      code: `function RemovableTags() {
  const [tags, setTags] = useState(['Design', 'Research', 'Q3']);

  return (
    <Stack direction="row" gap="space.2">
      {tags.map((tag) => (
        <Chip key={tag} label={tag} onRemove={() => setTags((current) => current.filter((t) => t !== tag))} />
      ))}
    </Stack>
  );
}`,
    },
    {
      title: 'Multi-select values',
      description: 'Selected values shown under a field, each removable.',
      render: () => <AssigneePicker />,
      code: `function AssigneePicker() {
  const [assignees, setAssignees] = useState(['Priya Shah', 'Marco Diaz']);

  return (
    <Stack gap="space.2">
      <Input label="Assignees" placeholder="Search people" />
      <Stack direction="row" gap="space.2" role="list" aria-label="Selected assignees">
        {assignees.map((name) => (
          <Chip
            key={name}
            role="listitem"
            label={name}
            onRemove={() => setAssignees((current) => current.filter((n) => n !== name))}
          />
        ))}
      </Stack>
    </Stack>
  );
}`,
    },
    {
      title: 'States',
      description: 'Unselected and selected filter chips, and a removable chip.',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <Chip label="Unread" selected={false} onToggle={() => {}} />
          <Chip label="Starred" selected onToggle={() => {}} />
          <Chip label="Design" onRemove={() => {}} />
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <Chip label="Unread" selected={false} onToggle={() => {}} />
  <Chip label="Starred" selected onToggle={() => {}} />
  <Chip label="Design" onRemove={() => {}} />
</Stack>`,
    },
  ],
  props: [
    { name: 'label', type: 'string', required: true, description: 'Chip text.' },
    {
      name: 'onRemove',
      type: '() => void',
      description: 'Renders a remove button. Use for removable tags and multi-select values.',
    },
    {
      name: 'selected',
      type: 'boolean',
      description: 'Selected state for filter chips. Setting it (true or false) makes the chip a toggle button.',
    },
    {
      name: 'onToggle',
      type: '(selected: boolean) => void',
      description: 'Called with the next selected state when a selectable chip is toggled.',
    },
    {
      name: '...rest',
      type: "Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onClick'>",
      description:
        'Native span attributes such as id, className, role and aria-*, forwarded to the root <span>. onClick is not supported; use onToggle or onRemove.',
    },
  ],
  guidelines: [
    {
      do: 'Use Chip for removable or selectable tags, filters and multi-select values.',
      dont: "Don't hand-build pill-shaped divs or spans for tags or filters; use Chip.",
    },
    {
      do: 'Use Badge for read-only counts and status labels.',
      dont: "Don't use a Chip for static, read-only labels.",
    },
    {
      do: 'Control selected from state and update it in onToggle.',
      dont: "Don't pass selected without onToggle; the chip renders as a toggle that does nothing.",
    },
  ],
  tokens: [
    'chip.bg',
    'chip.fg',
    'chip.paddingX',
    'chip.radius',
    'chip.selected.bg',
    'chip.selected.fg',
    'color.border.focus',
    'space.1',
  ],
  accessibility: [
    'A selectable chip renders a <button> with aria-pressed, so its on/off state is announced.',
    'The remove control is a <button> with aria-label "Remove <label>", for example "Remove Design".',
    'Both buttons show a focus ring in color.border.focus on :focus-visible and work with Enter and Space.',
    'Group related filter chips with role="group" and an aria-label.',
  ],
};
