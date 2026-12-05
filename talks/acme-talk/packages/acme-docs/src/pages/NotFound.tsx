import { Page } from '../app/Page';
import { href } from '../lib/router';

export function NotFound({ path }: { path: string }) {
  return (
    <Page path={path} title="Page not found" lead={<p>No docs page lives at <code>{path}</code>.</p>}>
      <p>
        <a href={href('/')}>Go to the overview</a> or press <kbd className="kbd">/</kbd> to search.
      </p>
    </Page>
  );
}
