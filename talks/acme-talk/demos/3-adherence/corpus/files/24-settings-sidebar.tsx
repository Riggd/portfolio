import { Badge, Stack } from '@acme/ds';

interface NavItem {
  id: string;
  label: string;
  count?: number;
}

const sections: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'Account',
    items: [
      { id: 'profile', label: 'Profile' },
      { id: 'security', label: 'Security' },
      { id: 'notifications', label: 'Notifications', count: 3 },
    ],
  },
  {
    heading: 'Workspace',
    items: [
      { id: 'members', label: 'Members', count: 14 },
      { id: 'billing', label: 'Billing' },
      { id: 'integrations', label: 'Integrations' },
    ],
  },
];

export function SettingsSidebar({ activeId, onSelect }: { activeId: string; onSelect: (id: string) => void }) {
  return (
    <nav aria-label="Settings" style={{ padding: 'var(--space-4)', borderRight: '1px solid var(--color-border-default)' }}>
      {sections.map((s) => (
        <section key={s.heading} style={{ margin: '10px 0' }}>
          <h2
            style={{
              margin: 0,
              marginBottom: 'var(--space-2)',
              fontSize: 'var(--font-size-xs)',
              textTransform: 'uppercase',
              color: 'var(--color-text-secondary)',
            }}
          >
            {s.heading}
          </h2>
          <Stack gap="space.1">
            {s.items.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={item.id === activeId ? 'page' : undefined}
                onClick={() => onSelect(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text-primary)',
                  background: item.id === activeId ? 'var(--color-surface-tinted)' : 'transparent',
                  textDecoration: 'none',
                }}
              >
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.count ? <Badge label={String(item.count)} /> : null}
              </a>
            ))}
          </Stack>
        </section>
      ))}
    </nav>
  );
}
