import { create } from 'zustand';
import type { TaskSnapshot, TaskStats, Task } from '../../common/types';

type TodoState = {
  tasks: Task[];
  stats: TaskStats;
  loading: boolean;
  error?: string;
  selectedTaskId?: string;
  setSnapshot: (snapshot: TaskSnapshot) => void;
  setLoading: (loading: boolean) => void;
  setError: (error?: string) => void;
  setSelectedTask: (id?: string) => void;
};

export const useTodoStore = create<TodoState>((set) => ({
  tasks: [],
  stats: { total: 0, incomplete: 0 },
  loading: true,
  error: undefined,
  selectedTaskId: undefined,
  setSnapshot: (snapshot) =>
    set({ tasks: snapshot.tasks, stats: snapshot.stats, loading: false, error: undefined }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setSelectedTask: (id) => set({ selectedTaskId: id }),
}));
