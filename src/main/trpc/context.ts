export interface AppContext {
  readonly appVersion: string
}

export function createContext(): AppContext {
  return {
    appVersion: process.env.npm_package_version ?? '0.1.0',
  }
}
