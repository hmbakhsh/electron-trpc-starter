import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { trpc } from '@renderer/trpc'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const info = trpc.system.info.useQuery()
  const echo = trpc.system.echo.useMutation()
  const [text, setText] = useState('hello from renderer')

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Electron + tRPC Starter</h1>
        <p className="text-sm text-white/60">
          Type-safe IPC, TanStack Router, sandboxed preload, strict CSP.
        </p>
      </header>

      <section className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-white/50">
          system.info
        </h2>
        {info.isLoading ? (
          <p className="text-sm text-white/40">loading…</p>
        ) : info.data ? (
          <pre className="text-xs text-white/80">{JSON.stringify(info.data, null, 2)}</pre>
        ) : (
          <p className="text-sm text-red-400">error</p>
        )}
      </section>

      <section className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-white/50">
          system.echo (mutation)
        </h2>
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 rounded border border-white/10 bg-black/40 px-2 py-1 text-sm outline-none focus:border-white/30"
          />
          <button
            onClick={() => echo.mutate({ message: text })}
            className="rounded bg-white/10 px-3 py-1 text-sm hover:bg-white/20"
          >
            send
          </button>
        </div>
        {echo.data && (
          <pre className="mt-2 text-xs text-white/80">{JSON.stringify(echo.data, null, 2)}</pre>
        )}
      </section>
    </div>
  )
}
