import { Button, Input, Stack, Surface } from '@acme/ds';

const articles = [
  { id: 'h1', title: 'Invite your team', summary: 'Add people by email or share an invite link.' },
  { id: 'h2', title: 'Set up SSO', summary: 'Connect Okta, Azure AD or Google Workspace.' },
  { id: 'h3', title: 'Export your data', summary: 'Download projects as CSV or JSON.' },
];

export function HelpCenter() {
  return (
    <Stack gap="space.6">
      <Surface tone="tinted" padding="space.6">
        <Stack gap="space.3">
          <h1 style={{ margin: 0, fontSize: 'var(--font-size-2xl)', color: 'var(--color-text-primary)' }}>
            How can we help?
          </h1>
          <p style={{ margin: 0, color: 'var(--color-text-primary)' }}>
            Search the docs or browse popular articles below.
          </p>
          <Input label="Search help articles" placeholder="e.g. billing, SSO, export" />
        </Stack>
      </Surface>

      <Stack gap="space.3">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Popular articles</h2>
        {articles.map((a) => (
          <Surface key={a.id} padding="space.4">
            <Stack gap="space.1">
              <a href={`#${a.id}`} style={{ color: 'var(--color-text-link)', fontWeight: 'var(--font-weight-medium)' }}>
                {a.title}
              </a>
              <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>{a.summary}</p>
            </Stack>
          </Surface>
        ))}
      </Stack>

      <Stack direction="row" align="center" gap="space.3">
        <span style={{ flex: 1 }}>Still stuck?</span>
        <Button variant="primary">Contact support</Button>
      </Stack>
    </Stack>
  );
}
