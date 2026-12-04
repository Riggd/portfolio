import { rules } from '../data/rules';
import { href } from '../lib/router';
import type { Theme } from '../lib/theme';
import { CloseIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from './icons';

interface Props {
  navOpen: boolean;
  onToggleNav: () => void;
  onOpenSearch: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export function Header({ navOpen, onToggleNav, onOpenSearch, theme, onToggleTheme }: Props) {
  return (
    <header className="site-header">
      <button
        type="button"
        className="icon-button menu-button"
        aria-expanded={navOpen}
        aria-controls="sidebar"
        aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
        onClick={onToggleNav}
      >
        {navOpen ? <CloseIcon width={20} height={20} /> : <MenuIcon width={20} height={20} />}
      </button>
      <a className="wordmark" href={href('/')}>
        <span className="wordmark__mark" aria-hidden="true">
          A
        </span>
        <span className="wordmark__name">Acme DS</span>
      </a>
      <span className="version" title="Version from acme.rules.json">
        v{rules.version}
      </span>
      <div className="site-header__spacer" />
      <button
        type="button"
        className="search-trigger"
        onClick={onOpenSearch}
        aria-label="Search docs"
        aria-keyshortcuts="/ Control+K Meta+K"
      >
        <SearchIcon />
        <span className="search-trigger__label">Search docs</span>
        <span className="search-trigger__keys" aria-hidden="true">
          <kbd className="kbd">{isMac ? '⌘' : 'Ctrl'}</kbd>
          <kbd className="kbd">K</kbd>
        </span>
      </button>
      <button
        type="button"
        className="icon-button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {theme === 'dark' ? <SunIcon width={18} height={18} /> : <MoonIcon width={18} height={18} />}
      </button>
    </header>
  );
}
