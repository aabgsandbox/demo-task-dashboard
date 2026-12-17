import React from 'react';
import useDarkMode from '../hooks/useDarkMode';

/**
 * DarkModeToggle
 *
 * Renders a toggle button at the top-right of the dashboard header.
 * Displays ☀️ when the theme is light and 🌙 when the theme is dark.
 * Delegates all state and persistence logic to the useDarkMode hook.
 */
function DarkModeToggle() {
  const [isDark, toggleDark] = useDarkMode();

  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      data-testid="dark-mode-toggle"
      className="ml-auto flex items-center justify-center w-9 h-9 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-400 dark-mode-toggle"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {isDark ? '🌙' : '☀️'}
      </span>
    </button>
  );
}

export default DarkModeToggle;
