import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { findComponent } from '../data/registry';
import { rules } from '../data/rules';
import { useRoute } from '../lib/router';
import { useTheme } from '../lib/theme';
import { Changelog } from '../pages/Changelog';
import { Color } from '../pages/Color';
import { ComponentPage } from '../pages/ComponentPage';
import { Deprecations } from '../pages/Deprecations';
import { NotFound } from '../pages/NotFound';
import { Overview } from '../pages/Overview';
import { Principles } from '../pages/Principles';
import { Radius } from '../pages/Radius';
import { Spacing } from '../pages/Spacing';
import { Typography } from '../pages/Typography';
import { Header } from './Header';
import { SearchDialog } from './SearchDialog';
import { Sidebar } from './Sidebar';

function resolve(path: string): { title: string; element: ReactNode } {
  switch (path) {
    case '/':
      return { title: 'Overview', element: <Overview /> };
    case '/principles':
      return { title: 'Principles', element: <Principles /> };
    case '/foundations/color':
      return { title: 'Color', element: <Color /> };
    case '/foundations/spacing':
      return { title: 'Spacing', element: <Spacing /> };
    case '/foundations/typography':
      return { title: 'Typography', element: <Typography /> };
    case '/foundations/radius':
      return { title: 'Radius', element: <Radius /> };
    case '/changelog':
      return { title: 'Changelog', element: <Changelog /> };
    case '/deprecations':
      return { title: 'Deprecations', element: <Deprecations /> };
  }
  const m = /^\/components\/([^/]+)$/.exec(path);
  const doc = m?.[1] ? findComponent(m[1]) : undefined;
  if (doc) return { title: doc.name, element: <ComponentPage key={doc.name} doc={doc} /> };
  return { title: 'Not found', element: <NotFound path={path} /> };
}

const isTyping = (el: Element | null) =>
  !!el && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || (el as HTMLElement).isContentEditable);

export function App() {
  const route = useRoute();
  const [theme, toggleTheme] = useTheme();
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const firstRender = useRef(true);
  const { title, element } = resolve(route.path);

  // Title, scroll and focus on navigation.
  useEffect(() => {
    document.title = route.path === '/' ? 'Acme DS documentation' : `${title} · Acme DS`;
  }, [title, route.path]);

  useEffect(() => {
    setNavOpen(false);
    const initial = firstRender.current;
    firstRender.current = false;
    if (route.section) {
      const el = document.getElementById(route.section);
      if (el) {
        el.scrollIntoView({ block: 'start' });
        if (el.classList.contains('token-row')) {
          el.classList.remove('is-flash');
          void el.offsetWidth;
          el.classList.add('is-flash');
        }
        if (!initial) (el.matches('h2, h3, [tabindex]') ? el : el.querySelector<HTMLElement>('button, a'))?.focus({ preventScroll: true });
      }
      return;
    }
    window.scrollTo(0, 0);
    if (!initial) document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [route.path, route.section]);

  // Global shortcuts: "/" or Cmd/Ctrl+K opens search; Escape closes the mobile nav.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTyping(document.activeElement)) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape' && navOpen) {
        setNavOpen(false);
        document.querySelector<HTMLElement>('.menu-button')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);

  // Move focus into the drawer when it opens.
  useEffect(() => {
    if (!navOpen) return;
    (document.querySelector<HTMLElement>('#sidebar a[aria-current="page"]') ?? document.querySelector<HTMLElement>('#sidebar a'))?.focus();
  }, [navOpen]);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>
      <Header
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((o) => !o)}
        onOpenSearch={() => setSearchOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <div className="layout">
        <Sidebar path={route.path} open={navOpen} />
        {navOpen ? <button type="button" className="nav-backdrop" aria-label="Close navigation" onClick={() => setNavOpen(false)} /> : null}
        <main id="main" tabIndex={-1} className="main">
          {element}
          <footer className="site-footer">
            <p>
              Acme DS v{rules.version} is a mock design system for a talk on where AI fits in the design system lifecycle.
            </p>
          </footer>
        </main>
      </div>
      <SearchDialog open={searchOpen} onClose={closeSearch} />
    </>
  );
}
