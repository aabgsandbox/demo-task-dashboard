/**
 * useTheme.test.js
 * Unit tests for the useTheme hook — CHG0030012 dark mode toggle
 *
 * Stack: Vitest + @testing-library/react (jsdom environment)
 *
 * Covers:
 *   1. Toggle adds 'dark-mode' class to document.body; second toggle removes it
 *   2. localStorage.setItem is called with correct key/value on every toggle
 *   3. Stored 'dark' preference is applied on initialisation
 *   4. System prefers-color-scheme:dark fallback when localStorage is empty
 *   5. Light default when no stored preference and no system dark preference
 *   6. DarkModeToggle renders correct icon for each state
 *   7. DarkModeToggle has correct aria-label for each state
 */

import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { useTheme } from './useTheme';
import DarkModeToggle from '../components/DarkModeToggle';

// ─── Helpers ────────────────────────────────────────────────────────────────

function mockMatchMedia(matches) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-color-scheme: dark)' ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

// ─── Setup / Teardown ────────────────────────────────────────────────────────

beforeEach(() => {
  // Reset body class and localStorage before each test
  document.body.classList.remove('dark-mode');
  localStorage.clear();
  vi.spyOn(Storage.prototype, 'setItem');
  vi.spyOn(Storage.prototype, 'getItem');
  // Default: no system dark preference
  mockMatchMedia(false);
});

afterEach(() => {
  vi.restoreAllMocks();
  document.body.classList.remove('dark-mode');
});

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('useTheme — toggle behaviour', () => {
  it('1. adds dark-mode class to document.body on first toggle', async () => {
    const { result } = renderHook(() => useTheme());

    expect(document.body.classList.contains('dark-mode')).toBe(false);

    await act(async () => {
      result.current.toggleTheme();
    });

    expect(document.body.classList.contains('dark-mode')).toBe(true);
  });

  it('1b. removes dark-mode class on second toggle (back to light)', async () => {
    const { result } = renderHook(() => useTheme());

    await act(async () => { result.current.toggleTheme(); }); // → dark
    await act(async () => { result.current.toggleTheme(); }); // → light

    expect(document.body.classList.contains('dark-mode')).toBe(false);
  });
});

describe('useTheme — localStorage persistence', () => {
  it('2a. writes theme-preference=dark to localStorage when toggling to dark', async () => {
    const { result } = renderHook(() => useTheme());

    await act(async () => { result.current.toggleTheme(); });

    expect(localStorage.setItem).toHaveBeenCalledWith('theme-preference', 'dark');
  });

  it('2b. writes theme-preference=light to localStorage when toggling back to light', async () => {
    const { result } = renderHook(() => useTheme());

    await act(async () => { result.current.toggleTheme(); }); // → dark
    await act(async () => { result.current.toggleTheme(); }); // → light

    expect(localStorage.setItem).toHaveBeenLastCalledWith('theme-preference', 'light');
  });
});

describe('useTheme — initialisation from localStorage', () => {
  it('3. applies dark theme on init when localStorage contains "dark"', async () => {
    localStorage.setItem('theme-preference', 'dark');

    const { result } = renderHook(() => useTheme());

    // Allow useEffect to flush
    await act(async () => {});

    expect(result.current.isDark).toBe(true);
    expect(document.body.classList.contains('dark-mode')).toBe(true);
  });

  it('3b. applies light theme on init when localStorage contains "light"', async () => {
    localStorage.setItem('theme-preference', 'light');
    mockMatchMedia(true); // system prefers dark — localStorage should win

    const { result } = renderHook(() => useTheme());
    await act(async () => {});

    expect(result.current.isDark).toBe(false);
    expect(document.body.classList.contains('dark-mode')).toBe(false);
  });
});

describe('useTheme — system preference fallback', () => {
  it('4. applies dark theme when localStorage is empty and system prefers dark', async () => {
    mockMatchMedia(true); // OS dark mode on

    const { result } = renderHook(() => useTheme());
    await act(async () => {});

    expect(result.current.isDark).toBe(true);
    expect(document.body.classList.contains('dark-mode')).toBe(true);
  });

  it('5. defaults to light theme when localStorage is empty and no system dark preference', async () => {
    mockMatchMedia(false); // OS dark mode off

    const { result } = renderHook(() => useTheme());
    await act(async () => {});

    expect(result.current.isDark).toBe(false);
    expect(document.body.classList.contains('dark-mode')).toBe(false);
  });
});

describe('DarkModeToggle — rendering', () => {
  it('6a. renders sun icon (☀️) when isDark is false', () => {
    render(<DarkModeToggle isDark={false} onToggle={() => {}} />);
    expect(screen.getByTestId('dark-mode-toggle')).toHaveTextContent('☀️');
  });

  it('6b. renders moon icon (🌙) when isDark is true', () => {
    render(<DarkModeToggle isDark={true} onToggle={() => {}} />);
    expect(screen.getByTestId('dark-mode-toggle')).toHaveTextContent('🌙');
  });

  it('7a. has aria-label "Switch to dark mode" when isDark is false', () => {
    render(<DarkModeToggle isDark={false} onToggle={() => {}} />);
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
  });

  it('7b. has aria-label "Switch to light mode" when isDark is true', () => {
    render(<DarkModeToggle isDark={true} onToggle={() => {}} />);
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
  });

  it('calls onToggle when button is clicked', async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(<DarkModeToggle isDark={false} onToggle={onToggle} />);

    await user.click(screen.getByTestId('dark-mode-toggle'));

    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
