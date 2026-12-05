import { navGroups } from '../data/nav';
import { href } from '../lib/router';
import { Tag } from './Tag';

export function Sidebar({ path, open }: { path: string; open: boolean }) {
  return (
    <nav id="sidebar" className={open ? 'sidebar is-open' : 'sidebar'} aria-label="Documentation">
      {navGroups.map((g) => {
        const id = 'nav-' + g.title.toLowerCase().replace(/\s+/g, '-');
        return (
          <div className="nav-group" key={g.title}>
            <p className="nav-group__title" id={id}>
              {g.title}
            </p>
            <ul aria-labelledby={id}>
              {g.items.map((item) => (
                <li key={item.path}>
                  <a href={href(item.path)} aria-current={item.path === path ? 'page' : undefined}>
                    <span>{item.title}</span>
                    {item.deprecated ? <Tag tone="warning">Deprecated</Tag> : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
