import { app, BrowserWindow, ipcMain, nativeTheme } from 'electron';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { IPC_CHANNELS } from '../common/ipc';
import type { TaskCreatePayload, TaskSnapshot } from '../common/types';
import { TaskStore } from './taskStore';

type WindowState = {
  width: number;
  height: number;
  x?: number;
  y?: number;
};

const isDev = !!process.env.VITE_DEV_SERVER_URL;
let mainWindow: BrowserWindow | null = null;
let store: TaskStore;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (process.argv.includes('--headless')) {
  app.commandLine.appendSwitch('headless');
  app.commandLine.appendSwitch('disable-gpu');
  app.commandLine.appendSwitch('no-sandbox');
  app.disableHardwareAcceleration();
}

const dataDir = process.env.TORNEDO_DATA_DIR || app.getPath('userData');

const windowStatePath = () => path.join(dataDir, 'window-state.json');

const defaultWindowState: WindowState = {
  width: 480,
  height: 640,
};

async function loadWindowState(): Promise<WindowState> {
  try {
    const data = await fs.readFile(windowStatePath(), 'utf-8');
    const state = JSON.parse(data) as WindowState;
    return {
      width: state.width ?? defaultWindowState.width,
      height: state.height ?? defaultWindowState.height,
      x: state.x,
      y: state.y,
    };
  } catch {
    return defaultWindowState;
  }
}

async function saveWindowState(window: BrowserWindow) {
  const bounds = window.getBounds();
  await fs.mkdir(path.dirname(windowStatePath()), { recursive: true });
  await fs.writeFile(windowStatePath(), JSON.stringify(bounds, null, 2), 'utf-8');
}

const createWindow = async () => {
  const state = await loadWindowState();

  mainWindow = new BrowserWindow({
    width: state.width,
    height: state.height,
    x: state.x,
    y: state.y,
    minWidth: 360,
    minHeight: 480,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#1c1c1c' : '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.on('close', async () => {
    if (mainWindow) {
      await saveWindowState(mainWindow);
    }
  });

  const pageUrl = isDev
    ? process.env.VITE_DEV_SERVER_URL!
    : new URL(path.join(__dirname, '../renderer/index.html'), 'file://').toString();

  await mainWindow.loadURL(pageUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }
};

const broadcast = (snapshot: TaskSnapshot) => {
  if (!mainWindow) return;
  mainWindow.webContents.send(IPC_CHANNELS.BROADCAST, snapshot);
};

app.whenReady().then(async () => {
  const tasksPath = path.join(dataDir, 'tasks.json');
  store = await TaskStore.create(tasksPath);
  await createWindow();

  ipcMain.handle(IPC_CHANNELS.LOAD, async () => {
    const snapshot = await store.load();
    broadcast(snapshot);
    return snapshot;
  });

  ipcMain.handle(IPC_CHANNELS.ADD, async (_event, payload: TaskCreatePayload) => {
    if (!payload.title.trim()) {
      throw new Error('Title is required');
    }
    const snapshot = await store.add(payload);
    broadcast(snapshot);
    return snapshot;
  });

  ipcMain.handle(IPC_CHANNELS.TOGGLE, async (_event, id: string) => {
    const snapshot = await store.toggleComplete(id);
    broadcast(snapshot);
    return snapshot;
  });

  ipcMain.handle(IPC_CHANNELS.DELETE, async (_event, id: string) => {
    const snapshot = await store.delete(id);
    broadcast(snapshot);
    return snapshot;
  });

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
