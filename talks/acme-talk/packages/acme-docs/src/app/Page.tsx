import { useEffect, useState, type ReactNode } from 'react';
import { href } from '../lib/router';

export interface TocItem {
  id: string;
  title: string;
}

interface PageProps {
  path: string;
  eyebrow?: string;
  title: string;
  /** Extra content next to the title (status badges). */
  titleAside?: ReactNode;
  lead?: ReactNode;
  /** h2 sections, for the on-page table of contents. */
  toc?: TocItem[];
  children: ReactNode;
}

export function Page({ path, eyebrow, title, titleAside, lead, toc = [], children }: PageProps) {
  const showToc = toc.length >= 3;
  return (
    <div className={showToc ? 'page page--with-toc' : 'page'}>
      <article className="page__body">
        <header className="page__header">
          {eyebrow ? <p className="page__eyebrow">{eyebrow}</p> : null}
          <div className="page__title-row">
            <h1 id="page-title" tabIndex={-1}>
              {title}
            </h1>
            {titleAside}
          </div>
          {lead ? <div className="page__lead">{lead}</div> : null}
        </header>
        {children}
      </article>
      {showToc ? <Toc path={path} items={toc} /> : null}
    </div>
  );
}

export function Section({ id, title, children, lead }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section className="section" aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>
        {title}
      </h2>
      {lead ? <div className="section__lead">{lead}</div> : null}
      {children}
    </section>
  );
}

function Toc({ path, items }: { path: string; items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = items[0]?.id;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 120) current = item.id;
      }
      // At the bottom of the page, highlight the last section.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = items[items.length - 1]?.id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  return (
    <nav className="toc" aria-labelledby="toc-title">
      <p id="toc-title" className="toc__title">
        On this page
      </p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={href(path, item.id)} aria-current={active === item.id ? 'location' : undefined}>
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
