import type { TodoAPI } from '../common/types';

declare global {
  interface Window {
    todoAPI: TodoAPI;
  }
}

export {};
