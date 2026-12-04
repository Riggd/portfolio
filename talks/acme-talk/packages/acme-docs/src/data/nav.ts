import { componentDocs, componentPath } from './registry';

export interface NavItem {
  path: string;
  title: string;
  deprecated?: boolean;
  /** Search keywords for non-component pages. */
  keywords?: string;
}
export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    title: 'Getting started',
    items: [
      { path: '/', title: 'Overview', keywords: 'install import setup introduction' },
      { path: '/principles', title: 'Principles', keywords: 'rules token rules error categories guidance' },
    ],
  },
  {
    title: 'Foundations',
    items: [
      { path: '/foundations/color', title: 'Color', keywords: 'palette swatches contrast wcag semantic' },
      { path: '/foundations/spacing', title: 'Spacing', keywords: 'space scale padding margin gap' },
      { path: '/foundations/typography', title: 'Typography', keywords: 'font size weight line height type scale' },
      { path: '/foundations/radius', title: 'Radius', keywords: 'border radius corners rounded' },
    ],
  },
  {
    title: 'Components',
    items: componentDocs.map((d) => ({ path: componentPath(d), title: d.name, deprecated: d.status === 'deprecated' })),
  },
  {
    title: 'Resources',
    items: [
      { path: '/changelog', title: 'Changelog', keywords: 'release notes versions history' },
      { path: '/deprecations', title: 'Deprecations', keywords: 'deprecated removed migration replacement' },
    ],
  },
];

export const allNavItems = navGroups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.title })));
