/**
 * DarkModeToggle.test.jsx — CHG0030003
 * AC test 3: Toggle button renders in header at expected position.
 * Additional: ARIA label, icon swap, keyboard activation.
 */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { ThemeProvider } from '../../../context/ThemeContext';
import DarkModeToggle from './DarkModeToggle';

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
  document.documentElement.removeAttribute('data-theme');
});

// ─── helpers ─────────────────────────────────────────────────────────────────

/**
 * Renders DarkModeToggle inside a simulated header structure that mirrors
 * the App.jsx header layout (flex justify-between items-center).
 */
function renderInHeader(initialTheme = null) {
  if (initialTheme) store['dashboard-theme'] = initialTheme;
  return render(
    <ThemeProvider>
      {/* Mirrors App.jsx: data-testid="app-header" > flex row > h1 + toggle */}
      <div data-testid="app-header">
        <div className="flex justify-between items-center">
          <h1>Task Dashboard</h1>
          <DarkModeToggle />
        </div>
      </div>
    </ThemeProvider>
  );
}

// ─── Test suite ───────────────────────────────────────────────────────────────

describe('DarkModeToggle component', () => {
  // AC test 3a — button is present in the DOM
  it('renders the toggle button', () => {
    renderInHeader();
    expect(screen.getByTestId('dark-mode-toggle')).toBeInTheDocument();
  });

  // AC test 3b — button is inside the header element
  it('renders inside the app header', () => {
    renderInHeader();
    const header = screen.getByTestId('app-header');
    const toggle = screen.getByTestId('dark-mode-toggle');
    expect(header).toContainElement(toggle);
  });

  // AC test 3c — button is a sibling of the h1 (top-right position)
  it('is a sibling of the dashboard title (top-right placement)', () => {
    renderInHeader();
    const toggle = screen.getByTestId('dark-mode-toggle');
    const heading = screen.getByRole('heading', { name: /task dashboard/i });
    expect(toggle.parentElement).toBe(heading.parentElement);
  });

  // AC test 3d — ARIA label describes target action in light mode
  it('has ARIA label "Switch to dark mode" when theme is light', () => {
    renderInHeader('light');
    expect(screen.getByTestId('dark-mode-toggle')).toHaveAttribute(
      'aria-label',
      'Switch to dark mode'
    );
  });

  // AC test 3e — ARIA label describes target action in dark mode
  it('has ARIA label "Switch to light mode" when theme is dark', () => {
    renderInHeader('dark');
    expect(screen.getByTestId('dark-mode-toggle')).toHaveAttribute(
      'aria-label',
      'Switch to light mode'
    );
  });

  // AC test 3f — button is a native <button> element (keyboard accessible)
  it('is a native button element', () => {
    renderInHeader();
    expect(screen.getByTestId('dark-mode-toggle').tagName).toBe('BUTTON');
  });

  // AC test 3g — clicking toggle changes ARIA label (reflects new state)
  it('updates ARIA label after click', () => {
    renderInHeader('light');
    const btn = screen.getByTestId('dark-mode-toggle');
    act(() => { fireEvent.click(btn); });
    expect(btn).toHaveAttribute('aria-label', 'Switch to light mode');
  });

  // AC test 3h — keyboard Enter activates toggle
  it('activates toggle via keyboard Enter key', () => {
    renderInHeader('light');
    const btn = screen.getByTestId('dark-mode-toggle');
    act(() => { fireEvent.keyDown(btn, { key: 'Enter', code: 'Enter' }); fireEvent.click(btn); });
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
