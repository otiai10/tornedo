# Testing Strategy Notes

- **Unit coverage**: Core persistence logic lives in `src/main/taskStore.ts`. Vitest runs against a temporary filesystem location to confirm add/toggle/delete flows and JSON persistence semantics.
- **Renderer contract**: React components rely on the `window.todoAPI` bridge. Tests (`src/renderer/App.test.tsx`) stub the preload-exposed API to validate optimistic UI updates and subscription handling without booting Electron.
- **End-to-end UI**: Playwright drives the packaged Electron app via `_electron.launch`. Tests live in `spec/ui/todo.e2e.ts` and exercise lifecycle (add → complete → delete) plus keyboard shortcuts. For CI environments without a display server, launch Electron in headless mode via `playwright test -- --headed=false` or wrap the command with `xvfb-run`.
- **Data isolation**: `TORNEDO_DATA_DIR` can override the default `app.getPath('userData')`. Playwright and other automated runs set this value to a temp directory to avoid polluting real user data and make assertions repeatable.
- **Known caveat**: macOS sandboxed shells cannot spawn GUI apps during automated runs; expect `SIGABRT` if tests execute in a non-GUI session. Mitigate by running the suite on a runner with windowing support (e.g., GitHub Actions macOS with `xvfb-run`) or by toggling the renderer tests to web mode when Electron is unavailable.
