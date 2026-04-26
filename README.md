# electron-trpc-starter

Opinionated Electron starter with end-to-end type safety. The renderer talks to the main process over **tRPC-over-IPC**, so backend changes show up as renderer-side type errors instead of runtime IPC mistakes.

## Stack

- **electron-vite** + Electron 35 — three Vite builds (main / preload / renderer) with HMR for the renderer
- **React 19** + **TanStack Router** (file-based, hash history) + **TanStack Query**
- **tRPC 11** wired through `trpc-electron` — typed procedures over `ipcRenderer/ipcMain`
- **Tailwind v4** via the Vite plugin (no `tailwind.config.js`, no PostCSS)
- **TypeScript** with split web/node tsconfigs (the renderer can't see Node types and vice versa)
- **electron-builder** preconfigured for macOS DMGs (arm64 + x64)
- Sandboxed preload, `contextIsolation`, strict CSP, `permissionRequestHandler` denying everything

## Layout

```
src/
  main/          # Node — Electron main process
    trpc/        # router, context, procedures
    services/    # long-lived singletons (db, watchers, etc.)
  preload/       # bridge: exposes tRPC + electronAPI to renderer
  renderer/src/  # React app
    routes/      # TanStack file-based routes
  shared/        # types/constants safe in both contexts
```

## Develop

```bash
pnpm install
pnpm dev          # electron-vite dev with HMR
pnpm typecheck    # both node + web tsconfigs
pnpm build:mac    # signed-ready DMGs in ./release
```

## Adding a tRPC procedure

1. Add it to `src/main/trpc/procedures/<name>.ts`.
2. Mount the sub-router in `src/main/trpc/router.ts`.
3. Call from the renderer: `trpc.<name>.<proc>.useQuery()` — types flow automatically.

No IPC channel strings, no `contextBridge.exposeInMainWorld` per feature. The bridge is one line in `preload/index.ts` and never grows.

## Why this shape

A few decisions worth keeping vs. swapping out:

- **tRPC over hand-rolled IPC.** Writing `ipcMain.handle('git:status', …)` and a matching preload export per feature scales linearly with your surface area and gets stale on rename. tRPC erases that.
- **Hash history, not browser history.** `file://` plus `pushState` paths breaks reloads in packaged builds. Hash history just works.
- **Sandboxed preload + bundle externals = `electron`.** Sandboxed preloads can't `require` from `node_modules` at runtime; Vite has to inline everything except Electron itself.
- **CSP installed *after* `app.whenReady()`.** Doing it earlier silently crashes (electron/electron#42000).
- **Dev CSP gated on `ELECTRON_RENDERER_URL`, not `is.dev`.** That lets you run an unpackaged production bundle locally and still get the strict policy.
- **Two tsconfigs (`node` + `web`) referenced from a root.** Stops Node types leaking into renderer code and vice versa, while letting both build composite.
- **No StrictMode by default if you bring in Preact-bundling deps.** Some libraries that ship Preact internals (file-tree, diff renderers) don't survive double-mount cleanly. If you're on pure React, turn it back on.

## What's intentionally NOT here

- No state library — TanStack Query already covers server cache; reach for Zustand/Jotai when you actually need shared client state.
- No auto-updater — wire up `electron-updater` when you have a release pipeline.
- No tests — pick `vitest` for renderer/main, `playwright` for e2e.
- No GitHub Actions release workflow — kuro-diff has one (`.claude/skills/release-mac`) you can lift.

## License

MIT
