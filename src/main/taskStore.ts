import path from 'node:path';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import type {
  Task,
  TaskCreatePayload,
  TaskSnapshot,
} from '../common/types';

export class TaskStore {
  private tasks: Task[] = [];

  private constructor(private readonly filePath: string) {}

  static async create(filePath: string) {
    const store = new TaskStore(filePath);
    await store.init();
    return store;
  }

  private async init() {
    if (existsSync(this.filePath)) {
      const contents = await fs.readFile(this.filePath, 'utf-8');
      try {
        const parsed = JSON.parse(contents) as Task[];
        this.tasks = parsed.map((task) => ({
          ...task,
          createdAt: task.createdAt ?? new Date().toISOString(),
          updatedAt: task.updatedAt ?? new Date().toISOString(),
        }));
      } catch (error) {
        console.warn('Failed to parse tasks file, resetting.', error);
        this.tasks = [];
        await this.persist();
      }
    } else {
      await this.persist();
    }
  }

  private async persist() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(this.tasks, null, 2), 'utf-8');
  }

  private snapshot(): TaskSnapshot {
    const total = this.tasks.length;
    const incomplete = this.tasks.filter((task) => !task.completed).length;
    return {
      tasks: this.tasks,
      stats: { total, incomplete },
    };
  }

  async load() {
    return this.snapshot();
  }

  async add(payload: TaskCreatePayload) {
    const now = new Date().toISOString();
    const task: Task = {
      id: randomUUID(),
      title: payload.title.trim(),
      notes: payload.notes?.trim() || undefined,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };
    this.tasks = [task, ...this.tasks];
    await this.persist();
    return this.snapshot();
  }

  async toggleComplete(id: string) {
    const now = new Date().toISOString();
    this.tasks = this.tasks.map((task) =>
      task.id === id
        ? { ...task, completed: !task.completed, updatedAt: now }
        : task,
    );
    await this.persist();
    return this.snapshot();
  }

  async delete(id: string) {
    this.tasks = this.tasks.filter((task) => task.id !== id);
    await this.persist();
    return this.snapshot();
  }
}
