import { useCallback, useEffect, useState } from 'react';

/** Theme follows the device until the person picks one; the pick is remembered (theme only, never the token). */
export type Theme = 'light' | 'dark';
const KEY = 'bolstock.theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

function saved(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}
const current = (): Theme => saved() ?? (media().matches ? 'dark' : 'light');
const apply = (t: Theme) => {
  document.documentElement.dataset.theme = t;
};

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(current);
  useEffect(() => {
    apply(theme);
  }, [theme]);
  useEffect(() => {
    const m = media();
    const onChange = () => {
      if (!saved()) setTheme(m.matches ? 'dark' : 'light');
    };
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, []);
  const toggle = useCallback(() => {
    setTheme((t) => {
      const next: Theme = t === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* not remembered when storage is blocked */
      }
      return next;
    });
  }, []);
  return { theme, toggle };
}
