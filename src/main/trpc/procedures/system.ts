import { app } from 'electron'
import { z } from 'zod'
import { router, publicProcedure } from '../trpc.js'

export const systemRouter = router({
  info: publicProcedure.query(({ ctx }) => ({
    appVersion: ctx.appVersion,
    electron: process.versions.electron,
    node: process.versions.node,
    chrome: process.versions.chrome,
    platform: process.platform,
    arch: process.arch,
  })),

  echo: publicProcedure.input(z.object({ message: z.string() })).mutation(({ input }) => ({
    received: input.message,
    at: Date.now(),
    pid: process.pid,
  })),

  quit: publicProcedure.mutation(() => {
    app.quit()
    return { ok: true }
  }),
})
