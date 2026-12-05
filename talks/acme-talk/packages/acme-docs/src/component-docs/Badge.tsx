import { Badge, Stack, Surface } from '@acme/ds';
import type { ComponentDoc } from '../types';

export const doc: ComponentDoc = {
  name: 'Badge',
  status: 'stable',
  summary: 'Static, read-only label such as a count or a status label. Not interactive.',
  usage: {
    when: [
      'Counts next to a label, such as unread messages.',
      'Status labels on an item, such as Draft or Beta.',
    ],
    whenNot: [
      'Anything the user can remove, select or click: use Chip.',
      'Messages that explain a page or form state: use Alert.',
      'Actions: use Button.',
    ],
  },
  examples: [
    {
      title: 'Count',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <span>Notifications</span>
          <Badge label="3 new" />
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <span>Notifications</span>
  <Badge label="3 new" />
</Stack>`,
    },
    {
      title: 'Status labels',
      description: 'Badge has a single neutral style. The text carries the meaning.',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <Badge label="Draft" />
          <Badge label="Beta" />
          <Badge label="Archived" />
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <Badge label="Draft" />
  <Badge label="Beta" />
  <Badge label="Archived" />
</Stack>`,
    },
    {
      title: 'In a list item',
      render: () => (
        <Surface padding="space.4">
          <Stack direction="row" gap="space.3" align="center">
            <strong>Billing redesign</strong>
            <Badge label="In review" />
          </Stack>
        </Surface>
      ),
      code: `<Surface padding="space.4">
  <Stack direction="row" gap="space.3" align="center">
    <strong>Billing redesign</strong>
    <Badge label="In review" />
  </Stack>
</Surface>`,
    },
  ],
  props: [
    {
      name: 'label',
      type: 'string',
      required: true,
      description: 'Badge text, such as a count or a status label. Read-only.',
    },
    {
      name: '...rest',
      type: "Omit<HTMLAttributes<HTMLSpanElement>, 'children'>",
      description: 'Native span attributes such as id, className, title and aria-*, forwarded to the <span>.',
    },
  ],
  guidelines: [
    {
      do: 'Use Badge for static, read-only labels such as counts and status labels.',
      dont: "Don't use Badge for removable or clickable items; use Chip.",
    },
    {
      do: 'Keep the label short: a count or one or two words.',
      dont: "Don't attach onClick to a Badge or wrap it in a button.",
    },
    {
      do: 'Use Alert to communicate errors, failures or warnings.',
      dont: "Don't recolor a Badge with brand or action tokens to signal status.",
    },
  ],
  tokens: ['badge.bg', 'badge.fg', 'badge.paddingX', 'badge.radius', 'font.size.xs', 'font.weight.medium'],
  accessibility: [
    'Badge renders a plain <span> with no role and is not focusable, which is correct for read-only content.',
    'Its meaning comes from the text, not color. Put a bare number next to visible text that says what it counts ("Inbox 12"). Do not rely on aria-label: a <span> has no role, so many screen readers ignore it.',
    'Badge text is small (font.size.xs); keep labels short so they stay legible.',
  ],
};
