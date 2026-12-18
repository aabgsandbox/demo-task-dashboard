import React from 'react';

/**
 * DarkModeToggle — header button that switches between light and dark themes.
 *
 * Props:
 *   isDark   {boolean}  — current theme state
 *   onToggle {function} — callback to flip the theme
 */
function DarkModeToggle({ isDark, onToggle }) {
  return (
    <button
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      data-testid="dark-mode-toggle"
      className="
        flex items-center justify-center
        w-9 h-9 rounded-lg
        text-lg leading-none
        bg-neutral-100 hover:bg-neutral-200
        dark-mode-toggle-btn
        transition-colors duration-200
        focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
      "
    >
      <span aria-hidden="true">{isDark ? '🌙' : '☀️'}</span>
    </button>
  );
}

export default DarkModeToggle;
