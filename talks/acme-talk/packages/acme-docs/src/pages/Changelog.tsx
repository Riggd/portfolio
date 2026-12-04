import changelogSrc from '@acme-src/CHANGELOG.md?raw';
import { Page } from '../app/Page';
import { Markdown, parseMarkdown, renderInline } from '../lib/markdown';

const blocks = parseMarkdown(changelogSrc);
// The file's h1 and intro become the page title and lead.
const firstH2 = blocks.findIndex((b) => b.type === 'heading' && b.level === 2);
const intro = blocks.slice(0, firstH2 === -1 ? blocks.length : firstH2).filter((b) => b.type === 'paragraph');
const body = firstH2 === -1 ? [] : blocks.slice(firstH2);
const toc = body.flatMap((b) => (b.type === 'heading' && b.level === 2 ? [{ id: b.id, title: b.text }] : []));

export function Changelog() {
  return (
    <Page
      path="/changelog"
      eyebrow="Resources"
      title="Changelog"
      toc={toc.length >= 3 ? toc : []}
      lead={intro.map((b, i) => (b.type === 'paragraph' ? <p key={i}>{renderInline(b.text)}</p> : null))}
    >
      <div className="changelog">
        <Markdown blocks={body} />
      </div>
    </Page>
  );
}
