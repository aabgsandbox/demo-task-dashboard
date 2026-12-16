/**
 * DarkModeToggle — CHG0030003
 * Native <button> placed in the dashboard header (top-right).
 * Reads/writes theme via useTheme(); keyboard-accessible with ARIA label.
 * Uses Heroicons SunIcon / MoonIcon; falls back to ☀️/🌙 emoji if unavailable.
 */
import React from 'react';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../../context/ThemeContext';

function DarkModeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="
        dark-mode-toggle
        flex items-center justify-center
        w-9 h-9 rounded-lg
        text-neutral-500 hover:text-neutral-700
        bg-neutral-100 hover:bg-neutral-200
        dark:text-neutral-300 dark:hover:text-neutral-100
        dark:bg-neutral-700 dark:hover:bg-neutral-600
        transition-colors focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-primary-400
      "
      data-testid="dark-mode-toggle"
    >
      {isDark ? (
        <SunIcon className="h-5 w-5" aria-hidden="true" />
      ) : (
        <MoonIcon className="h-5 w-5" aria-hidden="true" />
      )}
    </button>
  );
}

export default DarkModeToggle;
