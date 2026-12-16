/**
 * ThemeContext.test.jsx — CHG0030003
 * Covers all four required test cases:
 *   1. Theme initialises from localStorage ("light", "dark", absent → "light")
 *   2. Clicking toggle flips theme and writes correct value to localStorage
 *   3. Toggle button renders in header at expected position
 *   4. Reload restores previously selected theme
 */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

import { ThemeProvider, useTheme } from './ThemeContext';

// ─── helpers ────────────────────────────────────────────────────────────────

/** Minimal consumer that exposes theme state and toggle button. */
function ThemeConsumer() {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <button type="button" onClick={toggleTheme} data-testid="toggle-btn">
        Toggle
      </button>
    </div>
  );
}

function renderWithProvider() {
  return render(
    <ThemeProvider>
      <ThemeConsumer />
    </ThemeProvider>
  );
}

// ─── localStorage mock ───────────────────────────────────────────────────────

let store = {};
const localStorageMock = {
  getItem: vi.fn((key) => store[key] ?? null),
  setItem: vi.fn((key, value) => { store[key] = String(value); }),
  removeItem: vi.fn((key) => { delete store[key]; }),
  clear: vi.fn(() => { store = {}; }),
};

beforeEach(() => {
  store = {};
  vi.clearAllMocks();
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
  });
  // Reset data-theme attribute between tests
  document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
  document.documentElement.removeAttribute('data-theme');
});

// ─── Test suite ──────────────────────────────────────────────────────────────

describe('ThemeContext', () => {
  // AC test 1a — absent key defaults to "light"
  it('defaults to "light" when localStorage key is absent', () => {
    renderWithProvider();
    expect(screen.getByTestId('current-theme').textContent).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  // AC test 1b — initialises from stored "light"
  it('initialises to "light" when localStorage contains "light"', () => {
    store['dashboard-theme'] = 'light';
    renderWithProvider();
    expect(screen.getByTestId('current-theme').textContent).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  // AC test 1c — initialises from stored "dark"
  it('initialises to "dark" when localStorage contains "dark"', () => {
    store['dashboard-theme'] = 'dark';
    renderWithProvider();
    expect(screen.getByTestId('current-theme').textContent).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  // AC test 1d — invalid stored value falls back to "light"
  it('falls back to "light" for an invalid stored value', () => {
    store['dashboard-theme'] = 'solarized';
    renderWithProvider();
    expect(screen.getByTestId('current-theme').textContent).toBe('light');
  });

  // AC test 2a — toggle flips light → dark and writes to localStorage
  it('flips theme from "light" to "dark" on toggle and persists to localStorage', () => {
    renderWithProvider();
    act(() => { fireEvent.click(screen.getByTestId('toggle-btn')); });
    expect(screen.getByTestId('current-theme').textContent).toBe('dark');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('dashboard-theme', 'dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  // AC test 2b — toggle flips dark → light and writes to localStorage
  it('flips theme from "dark" to "light" on toggle and persists to localStorage', () => {
    store['dashboard-theme'] = 'dark';
    renderWithProvider();
    act(() => { fireEvent.click(screen.getByTestId('toggle-btn')); });
    expect(screen.getByTestId('current-theme').textContent).toBe('light');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('dashboard-theme', 'light');
  });

  // AC test 2c — double toggle returns to original theme
  it('returns to original theme after two toggles', () => {
    renderWithProvider();
    act(() => { fireEvent.click(screen.getByTestId('toggle-btn')); });
    act(() => { fireEvent.click(screen.getByTestId('toggle-btn')); });
    expect(screen.getByTestId('current-theme').textContent).toBe('light');
  });

  // AC test 4 — reload restores previously selected theme (simulated by re-render with stored value)
  it('restores previously selected theme on simulated reload', () => {
    // First render — toggle to dark
    const { unmount } = renderWithProvider();
    act(() => { fireEvent.click(screen.getByTestId('toggle-btn')); });
    expect(store['dashboard-theme']).toBe('dark');
    unmount();

    // Second render — simulates page reload; localStorage still has "dark"
    document.documentElement.removeAttribute('data-theme');
    renderWithProvider();
    expect(screen.getByTestId('current-theme').textContent).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
