import type { ReactNode } from 'react';
import { Button, Card, Input, Stack, Surface } from '@acme/ds';

interface Comment {
  id: string;
  author: string;
  postedAgo: string;
  body: string;
}

interface CommentThreadProps {
  comments: Comment[];
  /** Older embeds still render the bordered legacy layout. */
  legacyLayout?: boolean;
}

function Shell({ legacy, children }: { legacy: boolean; children: ReactNode }) {
  const Container = legacy ? Card : Surface;
  return <Container>{children}</Container>;
}

export function CommentThread({ comments, legacyLayout = false }: CommentThreadProps) {
  return (
    <Shell legacy={legacyLayout}>
      <Stack gap="space.4">
        <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>Comments</h2>
        {comments.map((c) => (
          <Stack key={c.id} gap="space.1">
            <Stack direction="row" gap="space.2" align="center">
              <strong>{c.author}</strong>
              <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{c.postedAgo}</span>
            </Stack>
            <p style={{ margin: 0 }}>{c.body}</p>
          </Stack>
        ))}
        <Input label="Add a comment" placeholder="Write something…" />
        <Stack direction="row">
          <Button variant="primary">Post comment</Button>
        </Stack>
      </Stack>
    </Shell>
  );
}
