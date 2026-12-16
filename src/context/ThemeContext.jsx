/**
 * ThemeContext — CHG0030003
 * Provides theme state ("light" | "dark") and toggle function.
 * Persists selection to localStorage key "dashboard-theme".
 * Applies data-theme attribute to document.documentElement on every change.
 */
import React, { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'dashboard-theme';
const VALID_THEMES = ['light', 'dark'];

const ThemeContext = createContext(null);

/** Read stored theme; fall back to "light" for absent or invalid values. */
function readStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return VALID_THEMES.includes(stored) ? stored : 'light';
  } catch {
    return 'light';
  }
}

/** Apply data-theme attribute to the document root element. */
function applyThemeToDOM(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const initial = readStoredTheme();
    applyThemeToDOM(initial);
    return initial;
  });

  useEffect(() => {
    applyThemeToDOM(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // localStorage unavailable — theme still applied to DOM
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
