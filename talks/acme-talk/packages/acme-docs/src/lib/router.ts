// Hash routing: "#/components/button#examples" -> { path: "/components/button", section: "examples" }.
// Works as a static build under any base path; no router dependency.
import { useEffect, useState } from 'react';

export interface Route {
  path: string;
  section?: string;
}

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '');
  if (!h.startsWith('/')) return { path: '/' };
  const i = h.indexOf('#');
  const path = (i === -1 ? h : h.slice(0, i)).replace(/\/+$/, '') || '/';
  const section = i === -1 ? undefined : decodeURIComponent(h.slice(i + 1)) || undefined;
  return { path, section };
}

export function href(path: string, section?: string): string {
  return '#' + path + (section ? '#' + section : '');
}

export function navigate(path: string, section?: string) {
  window.location.hash = href(path, section).slice(1);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
