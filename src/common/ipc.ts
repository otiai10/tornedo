export const IPC_CHANNELS = {
  LOAD: 'tasks:load',
  ADD: 'tasks:add',
  TOGGLE: 'tasks:toggle',
  DELETE: 'tasks:delete',
  BROADCAST: 'tasks:broadcast',
} as const;

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];
