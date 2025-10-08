import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { TaskSnapshot } from '../common/types';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import { useTodoStore } from './store/todoStore';

const getApi = () => {
  if (!window.todoAPI) {
    throw new Error('todoAPI bridge is not available');
  }
  return window.todoAPI;
};

const useTodoSync = () => {
  const { setSnapshot, setLoading, setError, setSelectedTask } = useTodoStore();

  useEffect(() => {
    const api = getApi();

    const initialise = async () => {
      setLoading(true);
      try {
        const snapshot = await api.load();
        setSnapshot(snapshot);
        setSelectedTask(snapshot.tasks[0]?.id);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to load tasks');
      }
    };

    initialise();
    const unsubscribe = api.subscribe((snapshot: TaskSnapshot) => {
      setSnapshot(snapshot);
      if (!useTodoStore.getState().selectedTaskId && snapshot.tasks[0]) {
        setSelectedTask(snapshot.tasks[0].id);
      }
    });

    return unsubscribe;
  }, [setError, setLoading, setSelectedTask, setSnapshot]);
};

const useKeyboardShortcuts = (
  focusNewTask: () => void,
  deleteSelectedTask: () => void,
) => {
  const { selectedTaskId, tasks, setSelectedTask } = useTodoStore((state) => ({
    selectedTaskId: state.selectedTaskId,
    tasks: state.tasks,
    setSelectedTask: state.setSelectedTask,
  }));

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        focusNewTask();
        return;
      }

      if (isMeta && event.key === 'Backspace' && selectedTaskId) {
        event.preventDefault();
        deleteSelectedTask();
        return;
      }

      if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && tasks.length > 0) {
        event.preventDefault();
        const currentIndex = tasks.findIndex((task) => task.id === selectedTaskId);
        const nextIndex =
          event.key === 'ArrowDown'
            ? (currentIndex + 1) % tasks.length
            : (currentIndex - 1 + tasks.length) % tasks.length;
        const nextTask = tasks[nextIndex];
        if (nextTask) {
          setSelectedTask(nextTask.id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteSelectedTask, focusNewTask, selectedTaskId, setSelectedTask, tasks]);
};

export default function App() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { tasks, stats, loading, error, selectedTaskId, setSelectedTask, setLoading, setSnapshot, setError } =
    useTodoStore();

  useTodoSync();
  const api = getApi();

  const focusNewTask = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const addTask = useCallback(
    async (payload: { title: string; notes?: string }) => {
      setLoading(true);
      try {
        const snapshot = await api.add(payload);
        setSnapshot(snapshot);
        setSelectedTask(snapshot.tasks[0]?.id);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to add task');
      }
    },
    [api, setError, setLoading, setSelectedTask, setSnapshot],
  );

  const toggleTask = useCallback(
    async (id: string) => {
      setLoading(true);
      try {
        const snapshot = await api.toggleComplete(id);
        setSnapshot(snapshot);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to update task');
      }
    },
    [api, setError, setLoading, setSnapshot],
  );

  const deleteTask = useCallback(
    async (id: string) => {
      setLoading(true);
      try {
        const snapshot = await api.delete(id);
        setSnapshot(snapshot);
        const replacement = snapshot.tasks[0]?.id;
        setSelectedTask(id === selectedTaskId ? replacement : selectedTaskId);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Failed to delete task');
      }
    },
    [api, selectedTaskId, setError, setLoading, setSelectedTask, setSnapshot],
  );

  const deleteSelectedTask = useCallback(() => {
    if (!selectedTaskId) return;
    void deleteTask(selectedTaskId);
  }, [deleteTask, selectedTaskId]);

  useKeyboardShortcuts(focusNewTask, deleteSelectedTask);

  const statsLabel = useMemo(() => {
    if (stats.total === 0) return 'No tasks yet';
    return `${stats.incomplete} of ${stats.total} remaining`;
  }, [stats]);

  return (
    <div className="app">
      <header className="app__header">
        <h1>Tornedo</h1>
        <p className="app__subtitle">Stay on top of your focus list.</p>
      </header>
      <section className="app__input">
        <TodoInput onSubmit={addTask} disabled={loading} inputRef={inputRef} />
        <p className="app__caption">Cmd+N to focus, Enter to add, Cmd+Backspace to delete.</p>
      </section>
      <section className="app__stats" aria-live="polite">
        <span>{statsLabel}</span>
        {loading && <span className="app__loading">Syncing…</span>}
        {error && (
          <span role="alert" className="app__error">
            {error}
          </span>
        )}
      </section>
      <section className="app__list">
        <TodoList
          tasks={tasks}
          selectedTaskId={selectedTaskId}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onSelect={(id) => setSelectedTask(id)}
        />
      </section>
    </div>
  );
}
