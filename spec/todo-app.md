# Tornedo TODO App Spec

## Overview
- Desktop TODO manager built with Electron targeting macOS 14 Sonoma and later.
- Main process and renderer written in TypeScript.
- MVP focuses on offline single-user task tracking with a lightweight UI.

## Functional Requirements
- Create TODO items with title (required) and optional notes.
- Mark TODO items complete / incomplete.
- Delete TODO items individually.
- Persist TODO list locally between sessions using JSON file on disk.
- Show counts of total and incomplete tasks.
- Provide basic keyboard shortcuts: `Cmd+N` to focus the new task input, `Enter` to add, `Cmd+Backspace` to delete selected task.

## Non-Functional Requirements
- App window defaults to 480x640 and remembers last size/position.
- Light theme with accessible contrast (WCAG AA).
- No network access required during runtime.
- All text strings localized via simple dictionary to allow future i18n.

## Technical Constraints
- Use Electron 32.x or later.
- Renderer bundled with Vite + React 18 (TypeScript) for rapid UI.
- IPC channels typed via `electron-safe-ipc` pattern (custom types if package unavailable).
- Use PNPM for dependency management.

## Testing Requirements
- Unit tests for core task store logic (Vitest).
- UI end-to-end tests using Playwright Electron mode covering:
  - Adding, completing, deleting tasks.
  - State persistence between app restarts (stub storage when needed).
- Linting with ESLint + TypeScript rules, format with Prettier.

## Deliverables
- `pnpm start` launches the app with hot reload for renderer.
- `pnpm package` builds macOS `.app` bundle via electron-builder.
- `pnpm test` runs unit tests; `pnpm test:ui` runs Playwright suite.
- Documentation of setup and testing strategy in `knowledge/`.

