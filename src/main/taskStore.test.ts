import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { TaskStore } from './taskStore';

let tempDir: string;

beforeEach(async () => {
  tempDir = await mkdtemp(path.join(tmpdir(), 'tornedo-store-'));
});

describe('TaskStore', () => {
  it('adds tasks and calculates stats', async () => {
    const store = await TaskStore.create(path.join(tempDir, 'tasks.json'));

    const snapshotAfterAdd = await store.add({ title: 'Write tests' });
    expect(snapshotAfterAdd.tasks).toHaveLength(1);
    expect(snapshotAfterAdd.stats).toMatchObject({ total: 1, incomplete: 1 });

    const [{ id }] = snapshotAfterAdd.tasks;
    const snapshotAfterToggle = await store.toggleComplete(id);
    expect(snapshotAfterToggle.stats).toMatchObject({ total: 1, incomplete: 0 });

    const snapshotAfterDelete = await store.delete(id);
    expect(snapshotAfterDelete.tasks).toHaveLength(0);
    expect(snapshotAfterDelete.stats.incomplete).toBe(0);
  });

  it('persists tasks to disk between instances', async () => {
    const filePath = path.join(tempDir, 'tasks.json');
    const firstStore = await TaskStore.create(filePath);
    await firstStore.add({ title: 'Persist me ', notes: '  with whitespace  ' });

    const savedContents = await readFile(filePath, 'utf-8');
    expect(JSON.parse(savedContents)).toHaveLength(1);

    const secondStore = await TaskStore.create(filePath);
    const snapshot = await secondStore.load();
    expect(snapshot.tasks[0].title).toBe('Persist me');
    expect(snapshot.tasks[0].notes).toBe('with whitespace');
  });
});
