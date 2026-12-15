import { resolveManagerBase } from './connection.js'

export const RUNNING_SESSIONS_PATH = '/api/agent/thread-directory'

/** Read the Manager's cached Agent thread directory. Never triggers a scan or waits on one. */
export async function readRunningSessions(config, signal, dependencies = {}) {
  const fetcher = dependencies.fetch || globalThis.fetch
  const base = await (dependencies.resolveManagerBase || resolveManagerBase)(config, signal, dependencies)
  const limit = Math.max(1, Math.min(50, config.maxInjectedSessions ?? 8))
  const query = new URLSearchParams({ state: 'running', limit: String(limit), scope: 'all' })
  const response = await fetcher(`${base}${RUNNING_SESSIONS_PATH}?${query}`, { signal, redirect: 'error', headers: { accept: 'application/json' } })
  if (!response.ok) throw new Error('Agent thread directory HTTP ' + response.status)
  const result = await response.json()
  if (result?.code !== undefined && result.code !== 0) throw new Error('Agent thread directory query failed.')
  const data = result?.data ?? result
  const threads = Array.isArray(data?.threads) ? data.threads : []
  const total = Number.isSafeInteger(data?.total) ? data.total : threads.length
  return { ready: data?.ready === true, threads, total }
}

/**
 * One bounded cache per plugin instance. A cache miss returns immediately with
 * `ready: false`; the caller never blocks a model request on the Manager.
 */
export function createRunningSessionsCache(config = {}, dependencies = {}) {
  const now = dependencies.now || Date.now
  const read = dependencies.read || readRunningSessions
  const ttl = config.runningSessionsCacheMs ?? 20000
  const deadline = config.runningSessionsTimeoutMs ?? 5000
  const lifetime = new AbortController()
  let snapshot = { ready: false, threads: [], total: 0, updatedAt: 0 }
  let nextRefresh = 0
  let pending = null
  let failed = false
  function refresh() {
    if (pending || lifetime.signal.aborted || now() < nextRefresh) return
    const timeout = new AbortController()
    const timer = setTimeout(() => timeout.abort(new Error('Running session refresh timed out.')), deadline)
    const signal = AbortSignal.any([lifetime.signal, timeout.signal])
    pending = Promise.resolve().then(() => read(config, signal, dependencies)).then(value => {
      signal.throwIfAborted()
      // A cache that reports itself cold replaces nothing and stays unpublishable.
      snapshot = value.ready
        ? { ready: true, threads: value.threads, total: value.total, updatedAt: now() }
        : { ...snapshot, ready: false }
      failed = !value.ready
    }).catch(() => {
      // A failed refresh keeps the previous confirmed listing but marks it unusable.
      failed = true
    }).finally(() => {
      clearTimeout(timer)
      nextRefresh = now() + ttl
      pending = null
    })
  }
  return {
    invalidate() {
      failed = true
      nextRefresh = 0
    },
    get() {
      refresh()
      return { ...snapshot, stale: failed || now() - snapshot.updatedAt >= ttl * 3 }
    },
    async dispose() {
      lifetime.abort()
      await pending
    },
  }
}

/** Render the bounded listing; an empty or unconfirmed cache contributes nothing. */
export function renderRunningSessions(snapshot, config = {}) {
  if (!snapshot?.ready) return ''
  const limit = Math.max(1, Math.min(50, config.maxInjectedSessions ?? 8))
  const threads = snapshot.threads.filter(thread => thread && typeof thread.title === 'string' || typeof thread?.id === 'string').slice(0, limit)
  if (!threads.length) return ''
  const lines = [`[Rabi 运行中会话] 共 ${Number.isSafeInteger(snapshot.total) ? snapshot.total : threads.length} 个`, '来自 Rabi 缓存，只读；需要正文时用 rabiroute_agent_threads 读取具体会话。']
  for (const thread of threads) {
    const where = [thread.computer, thread.provider].filter(value => typeof value === 'string' && value.trim()).join(' · ')
    const task = typeof thread.task === 'string' && thread.task.trim() ? ` · 任务 ${thread.task.trim()}` : ''
    const state = thread.state === 'waiting' ? ' · 等待输入' : ''
    const cwd = typeof thread.cwd === 'string' && thread.cwd.trim() ? ` · ${thread.cwd.trim()}` : ''
    lines.push(`- ${(thread.title || thread.id).trim()}${where ? `（${where}）` : ''}${task}${state}${cwd}`)
  }
  const hidden = Number.isSafeInteger(snapshot.total) ? snapshot.total - threads.length : 0
  if (hidden > 0) lines.push(`- 另有 ${hidden} 个运行中会话未列出（上限 ${threads.length}）。`)
  return lines.join('\n')
}

/** Registers the runtime context; registration order follows the plan contexts. */
export function installRunningSessions(ctx, config, cache) {
  ctx.systemPrompt.context({
    name: 'rabiroute:running-sessions',
    order: 32,
    text: ({ agent } = {}) => {
      if (!agent) return ''
      return renderRunningSessions(cache.get(), config)
    },
  })
  cache.get()
}
