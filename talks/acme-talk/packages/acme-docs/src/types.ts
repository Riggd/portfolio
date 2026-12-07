// Contract between the docs shell (src/app, src/pages) and the per-component pages (src/component-docs).
import type { ReactNode } from 'react';

export interface PropDoc {
  name: string;
  /** TS type as shown to readers, e.g. "'primary' | 'secondary'". */
  type: string;
  default?: string;
  required?: boolean;
  description: string;
}

export interface ExampleDoc {
  title: string;
  description?: string;
  /** Live render. Use only Acme components and token CSS variables. */
  render: () => ReactNode;
  /** Source shown under the example. Keep it in sync with render. */
  code: string;
}

export interface ComponentDoc {
  /** Component name as exported from @acme/ds, e.g. "Button". Also the URL slug lowercased. */
  name: string;
  status: 'stable' | 'deprecated';
  /** For deprecated components: the replacement component name. */
  replacement?: string;
  summary: string;
  /** When to use / when not to use. */
  usage: { when: string[]; whenNot: string[] };
  examples: ExampleDoc[];
  props: PropDoc[];
  /** Do / don't pairs. Text taken from acme.rules.json where it exists. */
  guidelines: { do: string; dont: string }[];
  /** Component and semantic token names this component consumes, e.g. "button.primary.bg". */
  tokens: string[];
  accessibility: string[];
}
