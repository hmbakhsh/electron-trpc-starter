import { router } from './trpc.js'
import { systemRouter } from './procedures/system.js'

export const appRouter = router({
  system: systemRouter,
})

export type AppRouter = typeof appRouter
