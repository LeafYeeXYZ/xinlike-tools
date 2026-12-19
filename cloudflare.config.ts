import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'xinlike-tools',
    compatibilityDate: '2026-10-21',
    compatibilityFlags: ['nodejs_compat', 'enable_request_signal'],
    entrypoint: './worker/index.ts',
    workersDev: false,
    domains: ['xinlike-tools.leaf.place'],
    cache: {
      enabled: true,
    },
    observability: {
      logs: {
        enabled: true,
        headSamplingRate: 1,
        persist: true,
        invocationLogs: true,
      },
      traces: {
        enabled: true,
        persist: true,
        headSamplingRate: 1,
      },
    },
    assets: {
      notFoundHandling: 'none',
      runWorkerFirst: ['/tools/*', '/download/*'],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  },
})
