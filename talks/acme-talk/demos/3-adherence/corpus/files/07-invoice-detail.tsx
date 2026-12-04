import { Badge, Button, Card, Stack } from '@acme/ds';

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface Invoice {
  number: string;
  issued: string;
  status: 'Paid' | 'Due' | 'Overdue';
  items: LineItem[];
}

const invoice: Invoice = {
  number: 'INV-2041',
  issued: 'Nov 30, 2026',
  status: 'Paid',
  items: [
    { description: 'Team plan, 14 seats', quantity: 14, unitPrice: 12 },
    { description: 'Extra storage, 100 GB', quantity: 1, unitPrice: 20 },
  ],
};

export function InvoiceDetail() {
  const total = invoice.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  return (
    <Card title={`Invoice ${invoice.number}`}>
      <Stack gap="space.4">
        <Stack direction="row" align="center" gap="space.2">
          <span style={{ flex: 1, color: 'var(--color-text-secondary)' }}>Issued {invoice.issued}</span>
          <Badge label={invoice.status} />
        </Stack>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', paddingBottom: 'var(--space-2)' }}>Item</th>
              <th style={{ textAlign: 'right', paddingBottom: 'var(--space-2)' }}>Qty</th>
              <th style={{ textAlign: 'right', paddingBottom: 'var(--space-2)' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.description}>
                <td style={{ paddingBlock: 'var(--space-2)' }}>{item.description}</td>
                <td style={{ textAlign: 'right' }}>{item.quantity}</td>
                <td style={{ textAlign: 'right' }}>${item.quantity * item.unitPrice}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p style={{ margin: 0, textAlign: 'right', fontWeight: 'var(--font-weight-semibold)' }}>Total ${total}</p>

        <Stack direction="row" gap="space.2">
          <Button variant="primary">Download PDF</Button>
          <Button variant="secondary">Email to billing contact</Button>
        </Stack>
      </Stack>
    </Card>
  );
}
