import { useState, useEffect } from 'react';

const STORAGE_KEY = 'theme';
const DARK_CLASS = 'dark-mode';

/**
 * useDarkMode
 *
 * Reads the persisted theme preference from localStorage on mount,
 * applies/removes the 'dark-mode' class on document.body, and
 * writes the new preference back to localStorage on every toggle.
 *
 * @returns {[boolean, function]} [isDark, toggleDark]
 */
function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEY) === 'dark';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isDark) {
      document.body.classList.add(DARK_CLASS);
    } else {
      document.body.classList.remove(DARK_CLASS);
    }
    localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleDark = () => setIsDark((prev) => !prev);

  return [isDark, toggleDark];
}

export default useDarkMode;
