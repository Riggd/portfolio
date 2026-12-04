import { useState } from 'react';
import { Button, Input, Stack } from '@acme/ds';
import type { ComponentDoc } from '../types';

function EmailFieldWithValidation() {
  const [email, setEmail] = useState('sam@');
  const [error, setError] = useState<string | undefined>('Enter a valid email address.');

  function validate(value: string) {
    setError(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? undefined : 'Enter a valid email address.');
  }

  return (
    <Input
      label="Email"
      type="email"
      autoComplete="email"
      value={email}
      hint="We'll send the receipt here."
      error={error}
      onChange={(event) => {
        setEmail(event.target.value);
        if (error) validate(event.target.value);
      }}
      onBlur={(event) => validate(event.target.value)}
    />
  );
}

export const doc: ComponentDoc = {
  name: 'Input',
  status: 'stable',
  summary:
    'Single-line text entry with a required visible label, optional hint text, and a built-in error state that uses color.danger.* and sets aria-invalid.',
  usage: {
    when: [
      'Collecting a single line of text: names, emails, search terms, numbers, passwords.',
      'Any field that can fail validation: pass the message through the error prop.',
    ],
    whenNot: [
      "Never render a raw <input> with custom styles; Acme's Input already provides label, hint and error handling.",
      'Choosing one or more values from a known set: use selectable Chips.',
      'Multi-line text: Input is single-line only.',
    ],
  },
  examples: [
    {
      title: 'With a hint',
      description: 'Hint text explains the field. It is hidden while an error is shown.',
      render: () => <Input label="Workspace name" hint="Shown to everyone in your team." />,
      code: `<Input label="Workspace name" hint="Shown to everyone in your team." />`,
    },
    {
      title: 'Error state',
      description: 'Pass the message through error. It renders in color.danger.fg and marks the field invalid.',
      render: () => <Input label="Email" type="email" defaultValue="sam@" error="Enter a valid email address." />,
      code: `<Input label="Email" type="email" defaultValue="sam@" error="Enter a valid email address." />`,
    },
    {
      title: 'Validation with state',
      description: 'Validate on blur, then re-validate on each change once an error is showing.',
      render: () => <EmailFieldWithValidation />,
      code: `function EmailFieldWithValidation() {
  const [email, setEmail] = useState('sam@');
  const [error, setError] = useState<string | undefined>('Enter a valid email address.');

  function validate(value: string) {
    setError(/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value) ? undefined : 'Enter a valid email address.');
  }

  return (
    <Input
      label="Email"
      type="email"
      autoComplete="email"
      value={email}
      hint="We'll send the receipt here."
      error={error}
      onChange={(event) => {
        setEmail(event.target.value);
        if (error) validate(event.target.value);
      }}
      onBlur={(event) => validate(event.target.value)}
    />
  );
}`,
    },
    {
      title: 'Form layout',
      description: 'Space fields with Stack gap instead of margins on each Input.',
      render: () => (
        <Stack gap="space.4">
          <Input label="Full name" autoComplete="name" />
          <Input label="Email" type="email" autoComplete="email" />
          <Input label="Password" type="password" autoComplete="new-password" hint="At least 12 characters." />
          <Stack direction="row" gap="space.2">
            <Button variant="primary" type="submit">
              Create account
            </Button>
          </Stack>
        </Stack>
      ),
      code: `<Stack gap="space.4">
  <Input label="Full name" autoComplete="name" />
  <Input label="Email" type="email" autoComplete="email" />
  <Input label="Password" type="password" autoComplete="new-password" hint="At least 12 characters." />
  <Stack direction="row" gap="space.2">
    <Button variant="primary" type="submit">
      Create account
    </Button>
  </Stack>
</Stack>`,
    },
    {
      title: 'Disabled and read-only',
      render: () => (
        <Stack gap="space.4">
          <Input label="Workspace URL" defaultValue="acme.example/design" readOnly hint="Contact an admin to change it." />
          <Input label="Billing email" defaultValue="billing@acme.example" disabled />
        </Stack>
      ),
      code: `<Stack gap="space.4">
  <Input label="Workspace URL" defaultValue="acme.example/design" readOnly hint="Contact an admin to change it." />
  <Input label="Billing email" defaultValue="billing@acme.example" disabled />
</Stack>`,
    },
  ],
  props: [
    { name: 'label', type: 'string', required: true, description: 'Visible label. Required: every Input has one.' },
    {
      name: 'error',
      type: 'string',
      description: 'Error message. Shown below the field in color.danger.fg, replaces the hint, and sets aria-invalid.',
    },
    { name: 'hint', type: 'string', description: 'Helper text shown below the field when there is no error.' },
    {
      name: 'id',
      type: 'string',
      default: 'useId()',
      description: 'Id of the <input>. Generated automatically; the label and message are wired to it.',
    },
    {
      name: '...rest',
      type: "Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>",
      description:
        'Native input attributes such as type, value, onChange, placeholder, autoComplete, disabled and required, forwarded to the <input>. className goes on the wrapper.',
    },
  ],
  guidelines: [
    {
      do: 'Always give the Input a visible label.',
      dont: "Don't rely on placeholder text as the label.",
    },
    {
      do: 'Pass validation errors through the error prop, which uses color.danger.*.',
      dont: "Don't show field errors in a separate element with your own colors.",
    },
    {
      do: 'Use Input for single-line text entry.',
      dont: "Don't render a raw <input> with custom styles.",
    },
    {
      do: 'Write error messages that say how to fix the problem ("Enter a valid email address.").',
      dont: "Don't color errors with brand or action tokens.",
    },
  ],
  tokens: [
    'input.border',
    'input.borderFocus',
    'input.borderError',
    'input.errorFg',
    'input.hintFg',
    'input.padding',
    'input.radius',
    'color.text.primary',
    'color.surface.default',
    'space.1',
  ],
  accessibility: [
    'The label is a real <label> associated with the field via htmlFor/id, so clicking it focuses the input and screen readers announce it.',
    'The hint or error is linked with aria-describedby, so it is read after the label.',
    'error sets aria-invalid="true"; the message is text, so the error is not conveyed by color alone.',
    'Hint text uses color.text.secondary, which is only legible on color.surface.default. Place Inputs on a default surface.',
    'Set type and autoComplete (email, name, new-password) so browsers and assistive tech can help fill the field.',
    'Focus is shown with an outline in color.border.focus on :focus-visible.',
  ],
};
