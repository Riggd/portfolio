import { Button, Stack, Surface } from '@acme/ds';
import type { ComponentDoc } from '../types';

export const doc: ComponentDoc = {
  name: 'Button',
  status: 'stable',
  summary:
    'Triggers an action. Pick the variant by consequence: primary for the one main action, secondary for supporting actions, destructive for irreversible or data-losing actions, ghost for low-emphasis actions in dense UI.',
  usage: {
    when: [
      'The user performs an action: submit a form, save, confirm, open a dialog, delete.',
      'Primary: the single most important action in a view or dialog.',
      'Secondary: supporting actions next to a primary action, such as Cancel or Back.',
      'Destructive: irreversible or data-losing actions such as delete, remove permanently or revoke access, paired with a confirmation.',
      'Ghost: low-emphasis actions in dense UI, such as toolbars and inline edits.',
    ],
    whenNot: [
      'Navigating to another page: use a link styled with color.text.link.',
      'Reversible actions like Archive or Sign out: never use destructive for these.',
      'A second main action in the same view: only one primary Button per view or dialog.',
      'Toggling a filter or selecting a value: use a selectable Chip.',
    ],
  },
  examples: [
    {
      title: 'Variants',
      description: 'The four variants side by side. In a real view, keep to one primary.',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <Button variant="primary">Save changes</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="destructive">Delete project</Button>
          <Button variant="ghost">Edit</Button>
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <Button variant="primary">Save changes</Button>
  <Button variant="secondary">Cancel</Button>
  <Button variant="destructive">Delete project</Button>
  <Button variant="ghost">Edit</Button>
</Stack>`,
    },
    {
      title: 'Form actions',
      description: 'One primary action with a secondary action beside it. Use type="submit" on the primary inside a form.',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <Button variant="secondary">Back</Button>
          <Button variant="primary" type="submit">
            Continue
          </Button>
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <Button variant="secondary">Back</Button>
  <Button variant="primary" type="submit">
    Continue
  </Button>
</Stack>`,
    },
    {
      title: 'Confirming an irreversible delete',
      description:
        'Destructive is the main action of this confirmation, but it stays destructive, never primary. Cancel is secondary.',
      render: () => (
        <Surface tone="default" padding="space.5">
          <Stack gap="space.4">
            <Stack gap="space.2">
              <strong>Delete this workspace?</strong>
              <span style={{ color: 'var(--color-text-secondary)' }}>
                All projects and files in it are removed permanently. This can't be undone.
              </span>
            </Stack>
            <Stack direction="row" gap="space.2" align="center">
              <Button variant="secondary">Cancel</Button>
              <Button variant="destructive">Delete workspace</Button>
            </Stack>
          </Stack>
        </Surface>
      ),
      code: `<Surface tone="default" padding="space.5">
  <Stack gap="space.4">
    <Stack gap="space.2">
      <strong>Delete this workspace?</strong>
      <span style={{ color: 'var(--color-text-secondary)' }}>
        All projects and files in it are removed permanently. This can't be undone.
      </span>
    </Stack>
    <Stack direction="row" gap="space.2" align="center">
      <Button variant="secondary">Cancel</Button>
      <Button variant="destructive">Delete workspace</Button>
    </Stack>
  </Stack>
</Surface>`,
    },
    {
      title: 'Reversible actions',
      description: 'Archive and Sign out can be undone, so they use secondary, not destructive.',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <Button variant="secondary">Archive project</Button>
          <Button variant="secondary">Sign out</Button>
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <Button variant="secondary">Archive project</Button>
  <Button variant="secondary">Sign out</Button>
</Stack>`,
    },
    {
      title: 'Dense toolbar',
      description: 'Small ghost Buttons for low-emphasis actions in a toolbar.',
      render: () => (
        <Stack direction="row" gap="space.1" align="center">
          <Button variant="ghost" size="sm">
            Bold
          </Button>
          <Button variant="ghost" size="sm">
            Italic
          </Button>
          <Button variant="ghost" size="sm">
            Link
          </Button>
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.1" align="center">
  <Button variant="ghost" size="sm">
    Bold
  </Button>
  <Button variant="ghost" size="sm">
    Italic
  </Button>
  <Button variant="ghost" size="sm">
    Link
  </Button>
</Stack>`,
    },
    {
      title: 'Disabled',
      description: 'Use the native disabled attribute. Disabled text uses color.text.disabled.',
      render: () => (
        <Stack direction="row" gap="space.2" align="center">
          <Button variant="primary" disabled>
            Publish
          </Button>
          <Button variant="secondary" disabled>
            Preview
          </Button>
        </Stack>
      ),
      code: `<Stack direction="row" gap="space.2" align="center">
  <Button variant="primary" disabled>
    Publish
  </Button>
  <Button variant="secondary" disabled>
    Preview
  </Button>
</Stack>`,
    },
  ],
  props: [
    {
      name: 'variant',
      type: "'primary' | 'secondary' | 'destructive' | 'ghost'",
      default: "'primary'",
      description: 'Visual emphasis of the button. Choose by consequence, not by look.',
    },
    { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Button size. Use sm in dense UI such as toolbars.' },
    { name: 'children', type: 'ReactNode', required: true, description: 'Button label. Name the action, such as "Delete workspace".' },
    {
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
      default: "'button'",
      description: 'Native button type. Defaults to "button" so it never submits a form by accident; set "submit" explicitly.',
    },
    {
      name: '...rest',
      type: 'ButtonHTMLAttributes<HTMLButtonElement>',
      description: 'Native button attributes such as onClick, disabled, aria-* and className, forwarded to the <button>.',
    },
  ],
  guidelines: [
    {
      do: 'Use primary for the single most important action in a view or dialog.',
      dont: "Don't put two primary Buttons in one view.",
    },
    {
      do: 'Use destructive for irreversible or data-losing actions (delete, remove permanently, revoke access), paired with a confirmation.',
      dont: "Don't use primary for destructive actions, even when they're the main action in a dialog.",
    },
    {
      do: 'Use secondary for reversible actions such as Archive or Sign out.',
      dont: "Don't use destructive for reversible actions like Archive or Sign out.",
    },
    {
      do: 'Use ghost for low-emphasis actions in dense UI, such as toolbars and inline edits.',
      dont: "Don't reuse action tokens to build button-looking static decoration.",
    },
  ],
  tokens: [
    'button.primary.bg',
    'button.primary.bgHover',
    'button.primary.fg',
    'button.secondary.bg',
    'button.secondary.bgHover',
    'button.secondary.fg',
    'button.secondary.border',
    'button.destructive.bg',
    'button.destructive.bgHover',
    'button.destructive.fg',
    'button.ghost.bgHover',
    'button.ghost.fg',
    'button.paddingX',
    'button.paddingY',
    'button.radius',
    'color.border.focus',
    'color.text.disabled',
    'space.1',
    'space.2',
    'space.3',
  ],
  accessibility: [
    'Renders a native <button>, so it is focusable and activates with Enter and Space.',
    'type defaults to "button"; set type="submit" only on the button that submits the form.',
    'Shows a visible focus ring (color.border.focus) on :focus-visible.',
    'The label should describe the action on its own ("Delete workspace", not "OK"). Icon-only buttons need an aria-label.',
    'Use the disabled attribute rather than only styling the button as disabled, so assistive tech knows its state.',
    'Destructive actions need a confirmation step; the destructive color alone does not communicate risk to screen reader users.',
  ],
};
