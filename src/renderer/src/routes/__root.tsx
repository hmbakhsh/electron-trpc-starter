import { createRootRoute, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => (
    <div className="flex h-full flex-col">
      <div
        className="h-9 shrink-0 border-b border-white/5 bg-black/40"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      />
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  ),
})
