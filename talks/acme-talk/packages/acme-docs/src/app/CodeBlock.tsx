import { CopyButton } from './CopyButton';

interface Props {
  code: string;
  /** Short label shown in the toolbar, e.g. "tsx" or "bash". */
  language?: string;
}

export function CodeBlock({ code, language }: Props) {
  return (
    <div className="code-block">
      <div className="code-block__bar">
        <span className="code-block__lang">{language ?? 'code'}</span>
        <CopyButton text={code} label="Copy code" showText />
      </div>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
