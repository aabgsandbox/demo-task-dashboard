import { useState, useEffect } from 'react';

const STORAGE_KEY = 'theme-preference';
const DARK_CLASS = 'dark-mode';

/**
 * useTheme — manages light/dark theme state.
 *
 * Initialisation order (highest priority first):
 *   1. localStorage value ('light' | 'dark')
 *   2. OS/browser prefers-color-scheme: dark
 *   3. Default: light
 *
 * Applies / removes the CSS class `dark-mode` on document.body
 * and persists the choice to localStorage on every toggle.
 */
function getInitialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
  } catch {
    // localStorage unavailable (e.g. private browsing restrictions)
  }

  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return true;
  }

  return false;
}

export function useTheme() {
  const [isDark, setIsDark] = useState(getInitialTheme);

  // Sync CSS class on document.body whenever isDark changes
  useEffect(() => {
    if (isDark) {
      document.body.classList.add(DARK_CLASS);
    } else {
      document.body.classList.remove(DARK_CLASS);
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // Silently ignore write failures
      }
      return next;
    });
  };

  return { isDark, toggleTheme };
}
