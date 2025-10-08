import { describe, it, beforeEach, vi, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import type { TaskSnapshot, TodoAPI } from '../common/types';

const createSnapshot = (tasks: TaskSnapshot['tasks']): TaskSnapshot => ({
  tasks,
  stats: {
    total: tasks.length,
    incomplete: tasks.filter((task) => !task.completed).length,
  },
});

describe('App', () => {
  beforeEach(() => {
    const emptySnapshot = createSnapshot([]);
    const listeners = new Set<(snapshot: TaskSnapshot) => void>();

    const mockApi: TodoAPI = {
      load: vi.fn().mockResolvedValue(emptySnapshot),
      add: vi.fn(async (payload) => {
        const snapshot = createSnapshot([
          {
            id: '1',
            title: payload.title,
            notes: payload.notes,
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]);
        listeners.forEach((listener) => listener(snapshot));
        return snapshot;
      }),
      toggleComplete: vi.fn(),
      delete: vi.fn(),
      subscribe: (listener: (snapshot: TaskSnapshot) => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };

    Object.defineProperty(window, 'todoAPI', {
      configurable: true,
      value: mockApi,
    });
  });

  it('allows creating a task via the input form', async () => {
    render(<App />);

    const input = await screen.findByPlaceholderText('Add a task...');
    await userEvent.type(input, 'Plan UI tests');
    await userEvent.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Plan UI tests')).toBeInTheDocument();
    });
    expect(screen.getByText('1 of 1 remaining')).toBeInTheDocument();
  });
});
