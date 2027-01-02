import { useLayoutEffect, useState } from 'react';

const pages = new Set(['/', '/gentle-pause', '/login', '/support', '/profile', '/sora', '/mood', '/terms', '/privacy']);

export default function usePageNavigation() {
  const [url, setUrl] = useState(() => new URL(window.location.href));

  useLayoutEffect(() => {
    function navigate(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href]');
      if (!link || link.target || link.hasAttribute('download')) return;
      if (link.getAttribute('href').startsWith('#')) return;
      const next = new URL(link.href);
      if (next.origin !== window.location.origin || !(pages.has(next.pathname) || /^\/support\/[^/]+(?:\/booking)?\/?$/.test(next.pathname))) return;

      event.preventDefault();
      if (next.href !== window.location.href) {
        history.replaceState({ ...history.state, scrollY: window.scrollY }, '');
        history.pushState(null, '', next);
      }
      setUrl(next);
    }

    const restore = () => setUrl(new URL(window.location.href));
    document.addEventListener('click', navigate);
    window.addEventListener('popstate', restore);
    return () => {
      document.removeEventListener('click', navigate);
      window.removeEventListener('popstate', restore);
    };
  }, []);

  useLayoutEffect(() => {
    const section = document.getElementById(url.hash.slice(1));
    if (section) {
      if (url.pathname !== '/') section.scrollIntoView({ behavior: 'instant' });
      return;
    }
    window.scrollTo({ top: history.state?.scrollY ?? 0, behavior: 'instant' });
  }, [url]);

  return url.pathname.replace(/\/$/, '');
}
