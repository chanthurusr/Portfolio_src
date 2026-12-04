import { useEffect, useRef, useState } from 'react';

const storageKey = 'chanthuru-theme';
const validTheme = value => value === 'light' || value === 'dark';

function storedPreference() {
  try {
    const value = localStorage.getItem(storageKey);
    return validTheme(value) ? value : null;
  } catch {
    return null;
  }
}

export function useTheme() {
  const preference = useRef(storedPreference());
  const [theme, setTheme] = useState(() => {
    const initial = document.documentElement.dataset.theme;
    return validTheme(initial) ? initial : preference.current ??
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content', theme === 'dark' ? '#0c1020' : '#f7f8fc'
    );
  }, [theme]);

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const followSystem = () => {
      if (!preference.current) setTheme(media.matches ? 'dark' : 'light');
    };
    const syncPreference = event => {
      if (event.key !== storageKey && event.key !== null) return;
      preference.current = validTheme(event.newValue) ? event.newValue : null;
      setTheme(preference.current ?? (media.matches ? 'dark' : 'light'));
    };
    media.addEventListener('change', followSystem);
    window.addEventListener('storage', syncPreference);
    return () => {
      media.removeEventListener('change', followSystem);
      window.removeEventListener('storage', syncPreference);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    preference.current = next;
    try { localStorage.setItem(storageKey, next); } catch { /* The toggle still works without storage. */ }
    setTheme(next);
  };

  return [theme, toggleTheme];
}
