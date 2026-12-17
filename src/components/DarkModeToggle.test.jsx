/**
 * DarkModeToggle.test.jsx
 *
 * Tests for the DarkModeToggle component and the useDarkMode hook behaviour.
 * Stack: Vitest + @testing-library/react + @testing-library/jest-dom
 *
 * Covers all four acceptance-criteria scenarios:
 *   1. No stored preference  → defaults to light (body has no 'dark-mode' class)
 *   2. Stored 'dark'         → dark theme applied on mount
 *   3. Toggle light → dark   → writes 'dark' to localStorage
 *   4. Toggle dark  → light  → writes 'light' to localStorage
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import DarkModeToggle from './DarkModeToggle';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderToggle() {
  return render(<DarkModeToggle />);
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  // Reset body class and localStorage before every test
  document.body.classList.remove('dark-mode');
  localStorage.clear();
});

afterEach(() => {
  document.body.classList.remove('dark-mode');
  localStorage.clear();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('DarkModeToggle', () => {
  it('1. defaults to light theme when no localStorage preference is stored', () => {
    renderToggle();

    // Body must NOT carry the dark-mode class
    expect(document.body.classList.contains('dark-mode')).toBe(false);

    // Button should show the sun icon (light mode indicator)
    const btn = screen.getByTestId('dark-mode-toggle');
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(btn.textContent).toContain('☀️');
  });

  it('2. applies dark theme on mount when localStorage contains "dark"', () => {
    localStorage.setItem('theme', 'dark');

    renderToggle();

    // Body MUST carry the dark-mode class
    expect(document.body.classList.contains('dark-mode')).toBe(true);

    // Button should show the moon icon (dark mode indicator)
    const btn = screen.getByTestId('dark-mode-toggle');
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(btn.textContent).toContain('🌙');
  });

  it('3. toggling from light → dark adds dark-mode class and writes "dark" to localStorage', () => {
    // Start with no preference (light)
    renderToggle();

    const btn = screen.getByTestId('dark-mode-toggle');
    fireEvent.click(btn);

    expect(document.body.classList.contains('dark-mode')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(btn.textContent).toContain('🌙');
  });

  it('4. toggling from dark → light removes dark-mode class and writes "light" to localStorage', () => {
    // Start in dark mode
    localStorage.setItem('theme', 'dark');
    renderToggle();

    const btn = screen.getByTestId('dark-mode-toggle');
    fireEvent.click(btn);

    expect(document.body.classList.contains('dark-mode')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(btn.textContent).toContain('☀️');
  });

  it('5. toggle button is accessible — has aria-label describing the action', () => {
    renderToggle();
    const btn = screen.getByTestId('dark-mode-toggle');
    expect(btn).toHaveAttribute('aria-label', 'Switch to dark mode');

    // After clicking, label should flip
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-label', 'Switch to light mode');
  });
});
