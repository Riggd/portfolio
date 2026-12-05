import { Badge, Button, Chip, Input, Stack, Surface } from '@acme/ds';
import type { ComponentDoc } from '../types';

export const doc: ComponentDoc = {
  name: 'Stack',
  status: 'stable',
  summary:
    'Flex layout that spaces its children with a spacing token. Prefer Stack gap over margins on children.',
  usage: {
    when: [
      'Spacing siblings vertically (column, the default) or horizontally (row).',
      'Form fields, button groups, lists of Chips or Badges, sections of a page.',
      'Aligning items on the cross axis with align.',
    ],
    whenNot: [
      'Adding a background, border or padding around content: wrap it in a Surface.',
      'Two-dimensional grids: Stack is one-dimensional.',
    ],
  },
  examples: [
    {
      title: 'Column (default)',
      description: 'direction="column" and gap="space.4" are the defaults.',
      render: () => (
        <Stack>
          <Surface padding="space.4">First</Surface>
          <Surface padding="space.4">Second</Surface>
          <Surface padding="space.4">Third</Surface>
        </Stack>
      ),
      code: `<Stack>
  <Surface padding="space.4">First</Surface>
  <Surface padding="space.4">Second</Surface>
  <Surface padding="space.4">Third</Surface>
</Stack>`,
    },
    {
      title: 'Row with centered items',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <strong>Inbox</strong>
          <Badge label="12" />
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <strong>Inbox</strong>
  <Badge label="12" />
</Stack>`,
    },
    {
      title: 'Gap scale',
      description: 'gap takes space.1 to space.7 (4, 8, 12, 16, 24, 32, 48).',
      render: () => (
        <Stack gap="space.5">
          <Stack direction="row" gap="space.1">
            <Badge label="space.1" />
            <Badge label="space.1" />
          </Stack>
          <Stack direction="row" gap="space.3">
            <Badge label="space.3" />
            <Badge label="space.3" />
          </Stack>
          <Stack direction="row" gap="space.5">
            <Badge label="space.5" />
            <Badge label="space.5" />
          </Stack>
          <Stack direction="row" gap="space.7">
            <Badge label="space.7" />
            <Badge label="space.7" />
          </Stack>
        </Stack>
      ),
      code: `<Stack gap="space.5">
  <Stack direction="row" gap="space.1">
    <Badge label="space.1" />
    <Badge label="space.1" />
  </Stack>
  <Stack direction="row" gap="space.3">
    <Badge label="space.3" />
    <Badge label="space.3" />
  </Stack>
  <Stack direction="row" gap="space.5">
    <Badge label="space.5" />
    <Badge label="space.5" />
  </Stack>
  <Stack direction="row" gap="space.7">
    <Badge label="space.7" />
    <Badge label="space.7" />
  </Stack>
</Stack>`,
    },
    {
      title: 'Nested stacks in a form',
      description: 'An outer column spaces the sections; inner rows group the actions. No margins on children.',
      render: () => (
        <Stack gap="space.6">
          <Stack gap="space.4">
            <Input label="Project name" />
            <Input label="Repository URL" type="url" hint="Optional." />
          </Stack>
          <Stack direction="row" gap="space.2" align="center">
            <Button variant="secondary">Cancel</Button>
            <Button variant="primary" type="submit">
              Create project
            </Button>
          </Stack>
        </Stack>
      ),
      code: `<Stack gap="space.6">
  <Stack gap="space.4">
    <Input label="Project name" />
    <Input label="Repository URL" type="url" hint="Optional." />
  </Stack>
  <Stack direction="row" gap="space.2" align="center">
    <Button variant="secondary">Cancel</Button>
    <Button variant="primary" type="submit">
      Create project
    </Button>
  </Stack>
</Stack>`,
    },
    {
      title: 'Wrapping a row of filter chips',
      description: 'Native attributes pass through, so a token-based style can be added when needed.',
      render: () => (
        <Stack direction="row" gap="space.2" style={{ flexWrap: 'wrap' }}>
          <Chip label="Accessibility" selected onToggle={() => {}} />
          <Chip label="Design tokens" selected={false} onToggle={() => {}} />
          <Chip label="Performance" selected={false} onToggle={() => {}} />
          <Chip label="Testing" selected onToggle={() => {}} />
          <Chip label="Documentation" selected={false} onToggle={() => {}} />
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" style={{ flexWrap: 'wrap' }}>
  <Chip label="Accessibility" selected onToggle={() => {}} />
  <Chip label="Design tokens" selected={false} onToggle={() => {}} />
  <Chip label="Performance" selected={false} onToggle={() => {}} />
  <Chip label="Testing" selected onToggle={() => {}} />
  <Chip label="Documentation" selected={false} onToggle={() => {}} />
</Stack>`,
    },
  ],
  props: [
    { name: 'direction', type: "'row' | 'column'", default: "'column'", description: 'Layout direction.' },
    {
      name: 'gap',
      type: "'space.1' | 'space.2' | 'space.3' | 'space.4' | 'space.5' | 'space.6' | 'space.7'",
      default: "'space.4'",
      description: 'Space between children, as a spacing token.',
    },
    {
      name: 'align',
      type: "'start' | 'center' | 'end' | 'stretch'",
      default: "'stretch'",
      description: 'Cross-axis alignment (align-items).',
    },
    { name: 'children', type: 'ReactNode', required: true, description: 'Stacked children.' },
    {
      name: '...rest',
      type: 'HTMLAttributes<HTMLDivElement>',
      description: 'Native div attributes such as id, className, style, role and aria-*, forwarded to the root element.',
    },
  ],
  guidelines: [
    {
      do: 'Space siblings with Stack gap.',
      dont: "Don't add margins to children to space them.",
    },
    {
      do: 'Pick a gap from the spacing tokens (space.1 to space.7).',
      dont: "Don't use spacing values outside the scale (4, 8, 12, 16, 24, 32, 48).",
    },
    {
      do: 'Nest Stacks to build layouts: a column of sections, each with rows inside.',
      dont: "Don't use Stack to draw containers; wrap content in Surface for background and padding.",
    },
  ],
  tokens: ['space.1', 'space.2', 'space.3', 'space.4', 'space.5', 'space.6', 'space.7'],
  accessibility: [
    'Stack is a layout-only <div> with no role. Visual order matches DOM order, so reading and focus order stay intact.',
    'When a Stack groups related controls (such as a set of filters), add role="group" and an aria-label.',
    'When a Stack renders a list of items, use list semantics (role="list" on the Stack, role="listitem" on children) or a real list inside it.',
  ],
};
