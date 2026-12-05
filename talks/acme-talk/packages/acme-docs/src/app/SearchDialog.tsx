import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { navigate } from '../lib/router';
import { search, suggestions, type SearchEntry } from '../data/search';
import { SearchIcon } from './icons';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SearchDialog({ open, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();

  const results = useMemo(() => (query.trim() ? search(query) : suggestions), [query]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setQuery('');
      setActive(0);
      inputRef.current?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    onClose();
    navigate(entry.path, entry.section);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Home' && e.ctrlKey) {
      setActive(0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    }
  };

  const optionId = (i: number) => `${listId}-opt-${i}`;

  return (
    <dialog
      ref={dialogRef}
      className="search-dialog"
      aria-label="Search documentation"
      onClose={onClose}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes.
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="search-dialog__panel">
        <div className="search-dialog__field">
          <SearchIcon width={18} height={18} />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(active) : undefined}
            aria-label="Search pages, components and tokens"
            placeholder="Search pages, components, tokens…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="kbd">Esc</kbd>
        </div>
        {!query.trim() ? <p className="search-dialog__hint">Suggested</p> : null}
        <ul ref={listRef} id={listId} role="listbox" aria-label="Search results" className="search-dialog__results">
          {results.map((r, i) => (
            <li
              key={r.id}
              id={optionId(i)}
              role="option"
              aria-selected={i === active}
              className="search-result"
              onMouseMove={() => setActive(i)}
              onClick={() => go(r)}
            >
              <span className={`search-result__kind search-result__kind--${r.kind.toLowerCase()}`}>{r.kind}</span>
              <span className="search-result__text">
                <span className="search-result__title">
                  {r.swatch ? <span className="search-result__swatch" style={{ background: r.swatch }} aria-hidden="true" /> : null}
                  {r.title}
                </span>
                <span className="search-result__detail">{r.detail}</span>
              </span>
            </li>
          ))}
        </ul>
        {query.trim() && results.length === 0 ? (
          <p className="search-dialog__empty" role="status">
            No results for “{query}”.
          </p>
        ) : null}
        <p className="search-dialog__footer">
          <span>
            <kbd className="kbd">↑</kbd> <kbd className="kbd">↓</kbd> to move
          </span>
          <span>
            <kbd className="kbd">Enter</kbd> to open
          </span>
          <span>
            <kbd className="kbd">Esc</kbd> to close
          </span>
        </p>
      </div>
    </dialog>
  );
}
