import rulesJson from '@acme-src/acme.rules.json';

export interface TokenRule {
  id: string;
  rule: string;
  category: string;
}
export interface ErrorCategory {
  id: string;
  name: string;
  question: string;
  linterDetectable: string;
  example: string;
}
export interface Deprecation {
  name: string;
  replacement: string;
  since: string;
  removeIn: string;
}
export interface Rules {
  system: string;
  version: string;
  principles: string[];
  tokens: { spacingScale: string[]; rules: TokenRule[] };
  components: Record<string, { guidance?: unknown; dont?: string[]; deprecated?: boolean; replacement?: string }>;
  deprecated: Deprecation[];
  categories: ErrorCategory[];
}

export const rules = rulesJson as Rules;
export const categoryName = (id: string) => rules.categories.find((c) => c.id === id)?.name ?? id;
export const deprecationFor = (name: string) => rules.deprecated.find((d) => d.name === name);
