import { useId, useState, type ReactNode } from 'react';
import type { ExampleDoc } from '../types';
import { slugify } from '../lib/slug';
import { CopyButton } from './CopyButton';
import { CodeIcon } from './icons';

/** Light-only frame for live Acme previews: Acme tokens have no dark theme. */
export function PreviewFrame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="preview" role="group" aria-label={label ?? 'Live preview'}>
      <div className="preview__canvas acme-root">{children}</div>
    </div>
  );
}

export function Example({ example, idPrefix }: { example: ExampleDoc; idPrefix: string }) {
  const [open, setOpen] = useState(false);
  const codeId = useId();
  const id = `${idPrefix}-${slugify(example.title)}`;
  return (
    <div className="example">
      <h3 id={id} className="example__title">
        {example.title}
      </h3>
      {example.description ? <p className="example__desc">{example.description}</p> : null}
      <div className="example__frame">
        <PreviewFrame label={`${example.title} preview`}>{example.render()}</PreviewFrame>
        <div className="example__bar">
          <button
            type="button"
            className="text-button"
            aria-expanded={open}
            aria-controls={codeId}
            onClick={() => setOpen((o) => !o)}
          >
            <CodeIcon />
            {open ? 'Hide code' : 'Show code'}
          </button>
          <CopyButton text={example.code} label={`Copy code for ${example.title}`} showText />
        </div>
        <div id={codeId} className="example__code" hidden={!open}>
          <pre tabIndex={0}>
            <code>{example.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
