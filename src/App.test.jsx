import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import App from './App';

// ---------------------------------------------------------------------------
// Mock all child components so this test focuses solely on the header counter
// ---------------------------------------------------------------------------
vi.mock('./features/lists/components/TaskBoard', () => ({
  default: function MockTaskBoard() {
    return <div data-testid="mock-task-board" />;
  }
}));

vi.mock('./features/tasks/components/GlobalTaskForm', () => ({
  default: function MockGlobalTaskForm() {
    return <div data-testid="mock-global-task-form" />;
  }
}));

vi.mock('./context/TagContext', () => ({
  TagProvider: ({ children }) => <>{children}</>
}));

vi.mock('./context/ListContext', () => ({
  ListProvider: ({ children }) => <>{children}</>
}));

// ---------------------------------------------------------------------------
// Helper: configure the TaskContext mock with a given stats.remaining value
// ---------------------------------------------------------------------------
function mockTaskContext(remaining) {
  vi.doMock('./context/TaskContext', () => ({
    TaskProvider: ({ children }) => <>{children}</>,
    useTaskContext: () => ({
      stats: { total: remaining, completed: 0, remaining },
      tasks: [],
      addTask: vi.fn(),
      toggleTask: vi.fn(),
      deleteTask: vi.fn(),
      completeAllTasks: vi.fn(),
      deleteCompletedTasks: vi.fn(),
      updateTasksWithEditedTag: vi.fn(),
      updateTasksWithDeletedTag: vi.fn()
    })
  }));
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe('App — open-task counter in dashboard header', () => {
  afterEach(() => {
    vi.resetModules();
  });

  test('AC-3 — displays 0 when there are no open tasks', async () => {
    mockTaskContext(0);
    const { default: AppFresh } = await import('./App');
    render(<AppFresh />);
    const badge = screen.getByTestId('open-task-counter');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('0 open');
  });

  test('AC-1 — displays the correct count when there are open tasks (simulates tasks added)', async () => {
    mockTaskContext(3);
    const { default: AppFresh } = await import('./App');
    render(<AppFresh />);
    const badge = screen.getByTestId('open-task-counter');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('3 open');
  });

  test('AC-2 — counter reflects reduced count after tasks are completed', async () => {
    // Simulate state after 2 of 3 tasks completed → 1 remaining
    mockTaskContext(1);
    const { default: AppFresh } = await import('./App');
    render(<AppFresh />);
    const badge = screen.getByTestId('open-task-counter');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('1 open');
  });

  test('counter badge is always rendered in the header (never absent)', async () => {
    mockTaskContext(0);
    const { default: AppFresh } = await import('./App');
    render(<AppFresh />);
    expect(screen.getByTestId('app-header')).toBeInTheDocument();
    expect(screen.getByTestId('open-task-counter')).toBeInTheDocument();
  });
});
