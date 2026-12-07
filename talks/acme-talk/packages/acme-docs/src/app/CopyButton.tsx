import { useEffect, useRef, useState } from 'react';
import { copyText } from '../lib/clipboard';
import { CheckIcon, CopyIcon } from './icons';

interface Props {
  text: string;
  /** Accessible name, e.g. "Copy --color-text-primary". */
  label: string;
  /** Show a visible "Copy" text next to the icon. */
  showText?: boolean;
  className?: string;
}

export function CopyButton({ text, label, showText, className }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      className={['copy-button', showText ? 'copy-button--text' : null, className].filter(Boolean).join(' ')}
      onClick={onClick}
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {showText ? <span aria-hidden="true">{copied ? 'Copied' : 'Copy'}</span> : null}
      <span className="visually-hidden" role="status">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </button>
  );
}

/** Inline code with a copy button, used for token names and CSS variables. */
export function CopyCode({ text, kind = 'token' }: { text: string; kind?: string }) {
  return (
    <span className="copy-code">
      <code>{text}</code>
      <CopyButton text={text} label={`Copy ${kind} ${text}`} />
    </span>
  );
}
