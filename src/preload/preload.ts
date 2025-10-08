import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../common/ipc';
import type {
  TaskCreatePayload,
  TaskSnapshot,
  TodoAPI,
} from '../common/types';

const todoAPI: TodoAPI = {
  load: () => ipcRenderer.invoke(IPC_CHANNELS.LOAD),
  add: (payload: TaskCreatePayload) => ipcRenderer.invoke(IPC_CHANNELS.ADD, payload),
  toggleComplete: (id: string) => ipcRenderer.invoke(IPC_CHANNELS.TOGGLE, id),
  delete: (id: string) => ipcRenderer.invoke(IPC_CHANNELS.DELETE, id),
  subscribe: (listener) => {
    const handler = (_event: Electron.IpcRendererEvent, snapshot: TaskSnapshot) => {
      listener(snapshot);
    };
    ipcRenderer.on(IPC_CHANNELS.BROADCAST, handler);

    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.BROADCAST, handler);
    };
  },
};

contextBridge.exposeInMainWorld('todoAPI', todoAPI);
