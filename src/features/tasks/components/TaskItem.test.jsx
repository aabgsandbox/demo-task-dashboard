import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import TaskItem from './TaskItem';

// Mock the context functions
const mockToggleTask = vi.fn();
const mockDeleteTask = vi.fn();

vi.mock('../../../context/TaskContext', () => ({
  useTaskContext: () => ({
    toggleTask: mockToggleTask,
    deleteTask: mockDeleteTask
  })
}));

describe('TaskItem Component', () => {
  const mockTask = {
    id: 1,
    text: 'Test Task',
    isCompleted: false,
    tags: ['test', 'important']
  };

  const mockCompletedTask = {
    id: 2,
    text: 'Completed Task',
    isCompleted: true,
    tags: ['done']
  };

  beforeEach(() => {
    mockToggleTask.mockClear();
    mockDeleteTask.mockClear();
  });

  test('renders task item correctly', () => {
    render(<TaskItem task={mockTask} />);
    
    expect(screen.getByText('Test Task')).toBeInTheDocument();
    expect(screen.getByText('test')).toBeInTheDocument();
    expect(screen.getByText('important')).toBeInTheDocument();
    expect(screen.getByTestId(`task-checkbox-${mockTask.id}`)).not.toBeChecked();
  });

  test('renders completed task with appropriate styling', () => {
    render(<TaskItem task={mockCompletedTask} />);
    
    const taskText = screen.getByText('Completed Task');
    expect(taskText).toBeInTheDocument();
    expect(taskText).toHaveClass('line-through');
    expect(screen.getByTestId(`task-checkbox-${mockCompletedTask.id}`)).toBeChecked();
  });

  test('calls toggleTask when checkbox is clicked', () => {
    render(<TaskItem task={mockTask} />);
    
    fireEvent.click(screen.getByTestId(`task-checkbox-${mockTask.id}`));
    expect(mockToggleTask).toHaveBeenCalledWith(mockTask.id);
  });

  test('calls toggleTask when task text is clicked', () => {
    render(<TaskItem task={mockTask} />);
    
    fireEvent.click(screen.getByText(mockTask.text));
    expect(mockToggleTask).toHaveBeenCalledWith(mockTask.id);
  });

  test('calls deleteTask when delete button is clicked', () => {
    render(<TaskItem task={mockTask} />);
    
    fireEvent.click(screen.getByTestId(`delete-task-${mockTask.id}`));
    expect(mockDeleteTask).toHaveBeenCalledWith(mockTask.id);
  });

  test('renders task without tags when no tags are provided', () => {
    const taskWithoutTags = { ...mockTask, tags: [] };
    render(<TaskItem task={taskWithoutTags} />);
    
    expect(screen.getByText('Test Task')).toBeInTheDocument();
    expect(screen.queryByTestId(`task-tags-${taskWithoutTags.id}`)).not.toBeInTheDocument();
  });

  // --- S3-12: task_description acceptance criteria tests ---

  test('AC-5c: task card renders description when task.description is present and non-empty', () => {
    const taskWithDescription = {
      ...mockTask,
      id: 10,
      title: 'Task With Desc',
      description: 'Some helpful detail.',
    };
    render(<TaskItem task={taskWithDescription} />);

    const descEl = screen.getByTestId('task-description-10');
    expect(descEl).toBeInTheDocument();
    expect(descEl).toHaveTextContent('Some helpful detail.');
  });

  test('AC-5d: task card does not render description element when task.description is absent', () => {
    const taskWithoutDescription = {
      ...mockTask,
      id: 11,
      title: 'Task No Desc',
      // description intentionally omitted
    };
    render(<TaskItem task={taskWithoutDescription} />);

    expect(screen.queryByTestId('task-description-11')).not.toBeInTheDocument();
  });

  test('AC-5d: task card does not render description element when task.description is empty string', () => {
    const taskWithEmptyDescription = {
      ...mockTask,
      id: 12,
      title: 'Task Empty Desc',
      description: '',
    };
    render(<TaskItem task={taskWithEmptyDescription} />);

    expect(screen.queryByTestId('task-description-12')).not.toBeInTheDocument();
  });
});