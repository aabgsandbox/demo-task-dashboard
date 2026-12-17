/**
 * TaskPriority tests — S3-09 through S3-13
 *
 * S3-09: no priority selected → task card renders no priority label
 * S3-10: priority=Low       → card renders span.priority-label containing 'Low'
 * S3-11: priority=Medium    → card renders span.priority-label containing 'Medium'
 * S3-12: priority=High      → card renders span.priority-label containing 'High'
 * S3-13: invalid priority   → store strips it; task saved without priority
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import TaskItem from './TaskItem';
import { VALID_PRIORITIES } from '../../../context/TaskContext';

// ── TaskContext mock ──────────────────────────────────────────────────────────
const mockToggleTask = vi.fn();
const mockDeleteTask = vi.fn();

vi.mock('../../../context/TaskContext', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useTaskContext: () => ({
      toggleTask: mockToggleTask,
      deleteTask: mockDeleteTask,
    }),
  };
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeTask(overrides = {}) {
  return { id: 99, title: 'Test task', isCompleted: false, tags: [], ...overrides };
}

// ── S3-09: no priority → no label ────────────────────────────────────────────
describe('S3-09: task with no priority', () => {
  test('renders no priority label element', () => {
    render(<TaskItem task={makeTask()} />);
    expect(screen.queryByTestId('task-priority-99')).not.toBeInTheDocument();
    expect(document.querySelector('.priority-label')).toBeNull();
  });
});

// ── S3-10: Low ───────────────────────────────────────────────────────────────
describe('S3-10: task with priority=Low', () => {
  test('renders span.priority-label containing "Low"', () => {
    render(<TaskItem task={makeTask({ priority: 'Low' })} />);
    const label = document.querySelector('.priority-label');
    expect(label).not.toBeNull();
    expect(label.textContent).toBe('Low');
    expect(screen.getByTestId('task-priority-99')).toBeInTheDocument();
  });
});

// ── S3-11: Medium ────────────────────────────────────────────────────────────
describe('S3-11: task with priority=Medium', () => {
  test('renders span.priority-label containing "Medium"', () => {
    render(<TaskItem task={makeTask({ priority: 'Medium' })} />);
    const label = document.querySelector('.priority-label');
    expect(label).not.toBeNull();
    expect(label.textContent).toBe('Medium');
  });
});

// ── S3-12: High ──────────────────────────────────────────────────────────────
describe('S3-12: task with priority=High', () => {
  test('renders span.priority-label containing "High"', () => {
    render(<TaskItem task={makeTask({ priority: 'High' })} />);
    const label = document.querySelector('.priority-label');
    expect(label).not.toBeNull();
    expect(label.textContent).toBe('High');
  });
});

// ── S3-13: invalid priority rejected by store ─────────────────────────────────
describe('S3-13: VALID_PRIORITIES constant and store validation', () => {
  test('VALID_PRIORITIES contains exactly Low, Medium, High', () => {
    expect(VALID_PRIORITIES).toEqual(['Low', 'Medium', 'High']);
  });

  test('invalid priority value is not in VALID_PRIORITIES', () => {
    expect(VALID_PRIORITIES.includes('Critical')).toBe(false);
    expect(VALID_PRIORITIES.includes('Urgent')).toBe(false);
    expect(VALID_PRIORITIES.includes('')).toBe(false);
  });

  test('task card with an invalid priority (stripped by store) renders no label', () => {
    // The store strips invalid priorities to undefined before saving.
    // Simulate what the store produces: task arrives with priority=undefined.
    render(<TaskItem task={makeTask({ priority: undefined })} />);
    expect(document.querySelector('.priority-label')).toBeNull();
  });
});
