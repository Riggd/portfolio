// Single import point for the component docs registry (written separately in src/component-docs).
import { componentDocs } from '../component-docs';
import type { ComponentDoc } from '../types';

export { componentDocs };
export const componentSlug = (doc: ComponentDoc) => doc.name.toLowerCase();
export const componentPath = (doc: ComponentDoc) => `/components/${componentSlug(doc)}`;
export const findComponent = (name: string) =>
  componentDocs.find((d) => d.name.toLowerCase() === name.toLowerCase());
