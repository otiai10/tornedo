export type Task = {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TaskCreatePayload = {
  title: string;
  notes?: string;
};

export type TaskUpdatePayload = {
  id: string;
  updates: Partial<Pick<Task, 'title' | 'notes' | 'completed'>>;
};

export type TaskListResponse = {
  tasks: Task[];
};

export type TaskStats = {
  total: number;
  incomplete: number;
};

export type TaskSnapshot = TaskListResponse & {
  stats: TaskStats;
};

export type TodoAPI = {
  load: () => Promise<TaskSnapshot>;
  add: (payload: TaskCreatePayload) => Promise<TaskSnapshot>;
  toggleComplete: (id: string) => Promise<TaskSnapshot>;
  delete: (id: string) => Promise<TaskSnapshot>;
  subscribe: (listener: (snapshot: TaskSnapshot) => void) => () => void;
};
