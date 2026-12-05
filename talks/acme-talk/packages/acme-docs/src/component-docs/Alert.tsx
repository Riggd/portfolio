import { Alert, Button, Input, Stack } from '@acme/ds';
import type { ComponentDoc } from '../types';

export const doc: ComponentDoc = {
  name: 'Alert',
  status: 'stable',
  summary:
    'Inline, persistent message about the state of a page or form. The intent sets the meaning: success, warning, or danger for errors and failures.',
  usage: {
    when: [
      'Danger: an error or failure the user needs to know about, such as a failed payment or a form that could not be saved.',
      'Success: an action finished successfully and the result stays relevant on the page.',
      'Warning: something needs attention soon but has not failed yet, such as a trial ending.',
    ],
    whenNot: [
      'Neutral or informational messages ("Saved as draft"): that is not success, and Alert has no info intent.',
      'An error for a single field: pass it through the Input error prop instead.',
      'Brand or marketing callouts: Alert carries status meaning only.',
      'Grouping ordinary content: use Surface.',
    ],
  },
  examples: [
    {
      title: 'Intents',
      render: () => (
        <Stack gap="space.3">
          <Alert intent="success" title="Changes published">
            Your site is live with the latest changes.
          </Alert>
          <Alert intent="warning" title="Trial ends in 3 days">
            Add a payment method to keep your projects.
          </Alert>
          <Alert intent="danger" title="Payment failed">
            Update your card to keep your plan.
          </Alert>
        </Stack>
      ),
      code: `<Stack gap="space.3">
  <Alert intent="success" title="Changes published">
    Your site is live with the latest changes.
  </Alert>
  <Alert intent="warning" title="Trial ends in 3 days">
    Add a payment method to keep your projects.
  </Alert>
  <Alert intent="danger" title="Payment failed">
    Update your card to keep your plan.
  </Alert>
</Stack>`,
    },
    {
      title: 'Without a title',
      description: 'For short messages the body alone is enough.',
      render: () => <Alert intent="success">Invitation sent to 4 teammates.</Alert>,
      code: `<Alert intent="success">Invitation sent to 4 teammates.</Alert>`,
    },
    {
      title: 'Form-level error',
      description:
        'A danger Alert summarizes why the form could not be submitted; field errors still go through the Input error prop.',
      render: () => (
        <Stack gap="space.4">
          <Alert intent="danger" title="We couldn't create your account">
            Fix the highlighted field and try again.
          </Alert>
          <Input label="Email" type="email" defaultValue="sam@" error="Enter a valid email address." />
          <Stack direction="row" gap="space.2">
            <Button variant="primary" type="submit">
              Create account
            </Button>
          </Stack>
        </Stack>
      ),
      code: `<Stack gap="space.4">
  <Alert intent="danger" title="We couldn't create your account">
    Fix the highlighted field and try again.
  </Alert>
  <Input label="Email" type="email" defaultValue="sam@" error="Enter a valid email address." />
  <Stack direction="row" gap="space.2">
    <Button variant="primary" type="submit">
      Create account
    </Button>
  </Stack>
</Stack>`,
    },
    {
      title: 'Alert with an action',
      description: 'Body content can include a follow-up action. Keep it secondary so the page keeps one primary action.',
      render: () => (
        <Alert intent="warning" title="Storage almost full">
          <Stack gap="space.3" align="start">
            <span>You've used 9.5 GB of 10 GB. Uploads stop when storage is full.</span>
            <Button variant="secondary" size="sm">
              Manage storage
            </Button>
          </Stack>
        </Alert>
      ),
      code: `<Alert intent="warning" title="Storage almost full">
  <Stack gap="space.3" align="start">
    <span>You've used 9.5 GB of 10 GB. Uploads stop when storage is full.</span>
    <Button variant="secondary" size="sm">
      Manage storage
    </Button>
  </Stack>
</Alert>`,
    },
  ],
  props: [
    {
      name: 'intent',
      type: "'success' | 'warning' | 'danger'",
      required: true,
      description: 'Message type. danger for errors and failures, success for completed actions, warning for things that need attention.',
    },
    { name: 'title', type: 'string', description: 'Optional heading shown above the body.' },
    { name: 'children', type: 'ReactNode', required: true, description: 'Message body.' },
    {
      name: '...rest',
      type: "Omit<HTMLAttributes<HTMLDivElement>, 'title'>",
      description: 'Native div attributes such as id, className and aria-*, forwarded to the root element.',
    },
  ],
  guidelines: [
    {
      do: 'Use intent="danger" for errors and failures.',
      dont: "Don't restyle an Alert with brand or action tokens.",
    },
    {
      do: 'Use Alert for any persistent status message on a page or form.',
      dont: "Don't build alert-like boxes from Surface plus custom colors; use Alert.",
    },
    {
      do: 'Pick the intent by state: failure is danger, done is success, needs attention is warning.',
      dont: 'Don\'t use success for neutral messages such as "Saved as draft".',
    },
    {
      do: 'Show field-specific errors with the Input error prop, and use a danger Alert for a form-level summary.',
      dont: "Don't render field errors as separate Alerts or elements with your own colors.",
    },
  ],
  tokens: [
    'alert.success.bg',
    'alert.success.fg',
    'alert.success.border',
    'alert.warning.bg',
    'alert.warning.fg',
    'alert.warning.border',
    'alert.danger.bg',
    'alert.danger.fg',
    'alert.danger.border',
    'alert.padding',
    'alert.radius',
    'space.1',
    'font.weight.semibold',
  ],
  accessibility: [
    'intent="danger" renders role="alert", so screen readers announce it immediately. success and warning render role="status", which is announced politely.',
    'Render the Alert at the moment the state changes (for example after a failed submit) so the live region is announced then.',
    'Meaning is not carried by color alone: give the Alert a title or body text that states the problem and what to do.',
    'The title is a <p>, not a heading. If the Alert needs to appear in the page outline, put a heading in children.',
  ],
};
