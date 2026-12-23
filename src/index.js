import { managerMediaSchema, prepareManagerMedia, renderManagerMedia } from './media-output.js'
import { createWorkspacePlans, createWorkspacePlansHandler, WORKSPACE_PLANS_PATH } from './workspace-plans.js'
import { createPlanAdvanceHost, PLAN_ADVANCE_PATH } from './plan-advance.js'
import { installPlanContext } from './plan-context.js'
import { installPlanResources } from './plan-resources-install.js'
import { createRunningSessionsCache, installRunningSessions, renderRunningSessions } from './running-sessions.js'
import { createPlanStatusCache, createPlanStatusHandler, PLAN_STATUS_PATH } from './plan-status.js'
import { createPlanEventRelay, PLAN_EVENTS_PATH } from './plan-events.js'
import { createWorkspaceSkillProvider } from './workspace-skills.js'
import z from '@deepseek-ai/schemastery'
import { cleanBaseUrl, managerRequest, timeoutBudget } from './connection.js'
import { COMPUTER_HANDOFF_PATH, createComputerHandoffHandler } from './computer-handoff.js'
import { createPlanPanelHandler, PLAN_PANEL_PATH } from './plan-panel.js'
import { createLocateAgentHandler, LOCATE_AGENT_PATH } from './locate-agent.js'
import { createSpeechHandler, SPEECH_PATH } from './speech.js'
import { createAsrHandler, SPEECH_ASR_PATH } from './speech-asr.js'
import { rabiAssistantPreset } from './assistant-preset.js'
import { installNativeHooks } from './native-hooks.js'
import { createHostController } from './host-control.js'

export const Config = z.object({
  agentHooksEnabled: z.boolean().default(true),
  hookContextCacheEnabled: z.boolean().default(true),
  hookContextCacheFile: z.string().default(''),
  hookContextCacheMaxAgeMs: z.number().min(1000).max(2592000000).step(1).default(86400000),
  hookContextCacheMaxBytes: z.number().min(4096).max(16777216).step(1).default(2097152),
  hookContextCacheMaxEntries: z.number().min(1).max(512).step(1).default(64),
  hookContextForegroundMs: z.number().min(1).max(120000).step(1).default(350),
  allowOnToolCheckTimeout: z.boolean().default(false),
  hookContextRetryMs: z.number().min(1000).max(300000).step(1).default(15000),
  managerBaseUrl: z.string().default(''),
  webGuiOrigin: z.string().default(''),
  localAgentUnrestricted: z.boolean().default(false),
  hostExecutable: z.string().default(''),
  hostHistoryFile: z.string().default(''),
  hostStatusTimeoutMs: z.number().min(1000).max(120000).step(1).default(3000),
  hostDiscoveryRetryMs: z.number().min(0).max(60000).step(1).default(10000),
  enforceAgentCommunication: z.boolean().default(true),
  requestTimeoutMs: z.number().default(60000),
  workspaceSkillsEnabled: z.boolean().default(true),
  workspacePlanCachePages: z.number().min(1).max(256).step(1).default(32),
  workspacePlanEventDelayMs: z.number().min(50).max(10000).step(1).default(200),
  planAdvanceStartupDelayMs: z.number().min(1000).max(300000).step(1).default(10000),
  planAdvanceEventDelayMs: z.number().min(200).max(30000).step(1).default(1000),
  planAdvanceReconnectMs: z.number().min(1000).max(300000).step(1).default(15000),
  planAdvanceDueCheckMs: z.number().min(10000).max(3600000).step(1).default(60000),
  workspaceSkillCacheMs: z.number().min(1).max(2147483647).step(1).default(30000),
  planContextEnabled: z.boolean().default(true),
  runningSessionsEnabled: z.boolean().default(true),
  maxInjectedSessions: z.number().min(1).max(50).step(1).default(8),
  runningSessionsCacheMs: z.number().min(2000).max(600000).step(1).default(20000),
  runningSessionsTimeoutMs: z.number().min(500).max(30000).step(1).default(5000),
  planResourcesEnabled: z.boolean().default(true),
  planResourcesDirectory: z.string().default(''),
  planResourceRetryMs: z.number().min(1000).max(3600000).step(1).default(30000),
  planResourceTimeoutMs: z.number().min(1000).max(12000).step(1).default(12000),
  planResourceMaxBytes: z.number().min(1).max(10485760).step(1).default(10485760),
  planContextMaxPlans: z.number().min(1).max(100).step(1).default(16),
  planContextTextLimit: z.number().min(80).max(2000).step(1).default(300),
  planStatusCacheMs: z.number().min(10000).max(3600000).step(1).default(60000),
  planStatusTimeoutMs: z.number().min(1000).max(300000).step(1).default(120000),
  planStatusMaxPages: z.number().min(1).max(100).step(1).default(24),
  speechTimeoutMs: z.number().default(300000),
})
export const RABIROUTE_AGENT_PLUGIN_ID = 'rabiroute-agent'
export const RABIROUTE_AGENT_PLUGIN_NAME = 'RabiRoute Agent'
export const RABIROUTE_AGENT_PLUGIN_VERSION = '0.14.15'
export const RABIROUTE_AGENT_TOOL_NAMES = Object.freeze(['rabiroute_agent_threads', 'rabiroute_agent_send', 'rabiroute_manager_api'])
export const RABIROUTE_API_DISCOVERY_PROMPT = '接口合同默认逐层轻量发现。先 GET /api/agent/categories 查看分类，再 GET /api/agent/operations?category=<分类>&query=<URL编码关键词>&limit=10&cursor=<游标> 查询相关短页，并按响应游标继续。定位 operationId 后，GET /api/agent/operations/<编码operationId>?view=input 读取单项输入合同。需要结果说明或完整合同时，再按需使用 view=result 或 view=full。仅当旧 Manager 的发现端点明确返回 HTTP 404 时，按需 GET /api/agent/help 读取兼容合同。'
const THREADS_PATH = '/api/agent/threads'
const SEND_PATH = '/api/agent/send'
const SHELL_TOOLS = new Set(['bash', 'pwsh', 'powershell', 'terminal'])

export function createRabiRouteAgentRuntimeStatus(config = {}) {
  return { id: RABIROUTE_AGENT_PLUGIN_ID, name: RABIROUTE_AGENT_PLUGIN_NAME, version: RABIROUTE_AGENT_PLUGIN_VERSION, active: false,
    managerBaseUrl: cleanBaseUrl(config.managerBaseUrl), enforceAgentCommunication: config.enforceAgentCommunication !== false,
    requestTimeoutMs: timeoutBudget(config.requestTimeoutMs), tools: [...RABIROUTE_AGENT_TOOL_NAMES] }
}
function parseJsonObject(value, field) {
  let parsed
  try { parsed = JSON.parse(String(value || '')) } catch { throw new Error(field + ' must be valid JSON.') }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(field + ' must contain a JSON object.')
  return parsed
}
function normalizeThreadRequest(request) {
  const raw = request.messageSource || request.deliverySource
  if (!raw) return request
  if (request.messageSource && request.deliverySource && request.messageSource.sessionId !== request.deliverySource.sessionId) throw new Error('Conflicting messageSource and legacy deliverySource sessionId.')
  const agentAdapter = String(raw.agentAdapter || '').trim()
  const sessionId = String(raw.sessionId || '').trim()
  if (!agentAdapter || !sessionId) throw new Error('Agent source requires agentAdapter and sessionId.')
  if (request.sourceThreadId && request.sourceThreadId !== sessionId) throw new Error('messageSource.sessionId must match sourceThreadId.')
  const { deliverySource: _legacy, ...rest } = request
  return { ...rest, messageSource: { type: 'agent', agentAdapter, sessionId, sessionName: String(raw.sessionName || sessionId).trim(), agentType: String(raw.agentType || request.sourceAgentType || 'agent').trim(), ...(raw.workspace ? { workspace: String(raw.workspace) } : {}) } }
}

function validatePath(value) {
  const pathname = String(value || '').trim()
  if (!pathname.startsWith('/') || pathname.startsWith('//') || /[\\#\s\u0000-\u001f]/u.test(pathname)) throw new Error('Manager API path must be a same-origin relative path without whitespace or fragments.')
  const raw = pathname.split('?')[0]
  let decoded
  try { decoded = decodeURIComponent(raw) } catch { throw new Error('Invalid Manager path encoding.') }
  // Encoded resource IDs remain valid; nested encoding must not hide traversal.
  let inspected = decoded
  for (;;) {
    if (/[\\\u0000-\u0020]/u.test(inspected) || inspected.split('/').some(part => part === '.' || part === '..')) throw new Error('Manager path traversal or encoded control character is not allowed.')
    let next
    try { next = decodeURIComponent(inspected) } catch { break }
    if (next === inspected) break
    inspected = next
  }
  return { pathname, decoded }
}
function requestHeaders(value) {
  const input = value ? parseJsonObject(value, 'requestHeadersJson') : {}
  const headers = Object.create(null)
  for (const [key, val] of Object.entries(input)) {
    const name = key.toLowerCase()
    if (!/^[!#$%&'*+.^_`|~0-9a-z-]+$/.test(name) || typeof val !== 'string' || /[\r\n\u0000]/.test(val) || Object.hasOwn(headers, name)) throw new Error('Request headers require unique HTTP names and string values without control characters.')
    headers[name] = val
  }
  return headers
}
const output = {
  schema: { type: 'object', properties: {
    statusCode: { type: 'number' }, ok: { type: 'boolean' }, body: { type: 'string' }, etag: { type: 'string' }, uncertain: { type: 'boolean' }, localUnrestricted: { type: 'boolean' },
    headers: { type: 'object', additionalProperties: true },
    media: managerMediaSchema,
    mediaErrors: { type: 'array', items: { type: 'object', additionalProperties: true } },
    identity: { type: 'object', properties: { applicationGenerationId: { type: 'string' }, managerInstanceId: { type: 'string' } }, required: ['applicationGenerationId', 'managerInstanceId'], additionalProperties: false },
    error: { type: 'object', properties: { kind: { type: 'string' }, message: { type: 'string' }, code: { type: 'string' } }, required: ['kind', 'message'], additionalProperties: false },
    diagnostic: { type: 'object', properties: { timeoutMs: { type: 'number' }, reason: { type: 'string' }, stage: { type: 'array', items: { type: 'string' } }, requestId: { type: 'string' } }, required: ['timeoutMs', 'reason', 'stage'], additionalProperties: false },
  }, required: ['statusCode', 'ok', 'body'], additionalProperties: false },
  render: renderManagerMedia,
}
function toolDefinitions(config, dependencies = {}) {
  const timeoutMs = timeoutBudget(config.requestTimeoutMs) + 1000
  const definitions = [
    { name: 'rabiroute_agent_threads', description: 'Use the RabiRoute Manager thread bridge to list, read, resolve, create, rename, or send Agent sessions. Required for formal Agent-to-Agent delivery and replies.',
      parameters: { type: 'object', properties: { requestJson: { type: 'string', description: 'Complete /api/agent/threads JSON request.' } }, required: ['requestJson'], additionalProperties: false },
      async execute(args, exec) { const request = normalizeThreadRequest(parseJsonObject(args.requestJson, 'requestJson')); return managerRequest(config, THREADS_PATH, { method: 'POST', body: JSON.stringify(request) }, exec.signal, dependencies) } },
    { name: 'rabiroute_agent_send', description: 'Send a message through a configured RabiRoute message adapter. A successful Manager and channel receipt is the only proof that the message was sent.',
      parameters: { type: 'object', properties: { requestJson: { type: 'string', description: 'Complete /api/agent/send JSON request.' } }, required: ['requestJson'], additionalProperties: false },
      async execute(args, exec) { return managerRequest(config, SEND_PATH, { method: 'POST', body: JSON.stringify(parseJsonObject(args.requestJson, 'requestJson')) }, exec.signal, dependencies) } },
    { name: 'rabiroute_manager_api', description: 'Call any RabiRoute Manager API with no plugin endpoint allowlist. Start with GET /api/agent/categories, then search GET /api/agent/operations?category=<category>&query=<encoded-keywords>&limit=10&cursor=<cursor>. Read GET /api/agent/operations/<encoded-operationId>?view=input for the selected operation. Request view=result or view=full when needed. Use GET /api/agent/help for legacy Managers only after a discovery endpoint returns HTTP 404. Rabi owns authorization, methods, parameters and write preconditions. Inspect full receipts and uncertainty before retrying.',
      parameters: { type: 'object', properties: {
        method: { type: 'string', description: 'HTTP method from the current Rabi API contract, including GET, HEAD, OPTIONS, POST, PUT, PATCH and DELETE.' }, path: { type: 'string', description: 'Any same-origin Manager relative path and encoded query; no endpoint allowlist.' },
        bodyJson: { type: 'string', description: 'Optional serialized JSON value.' },
        bodyText: { type: 'string', description: 'Optional raw text body; supply at most one body field.' },
        bodyBase64: { type: 'string', description: 'Optional base64 binary body; set Content-Type to the current Rabi contract.' },
        requestHeadersJson: { type: 'string', description: 'Optional JSON object of HTTP headers required by Rabi, including Idempotency-Key and If-Match.' },
      }, required: ['method', 'path'], additionalProperties: false },
      async execute(args, exec) {
        const method = String(args.method || '').trim().toUpperCase()
        if (!/^[!#$%&'*+.^_`|~0-9A-Z-]+$/.test(method)) throw new Error('Invalid HTTP method.')
        const { pathname } = validatePath(args.path)
        const headers = requestHeaders(args.requestHeadersJson)
        const bodies = ['bodyJson', 'bodyText', 'bodyBase64'].filter(name => args[name] !== undefined)
        if (bodies.length > 1) throw new Error('Supply at most one request body field.')
        if (['GET', 'HEAD'].includes(method) && bodies.length) throw new Error('GET and HEAD requests cannot carry a body.')
        let body
        if (bodies[0] === 'bodyJson') {
          try { body = JSON.stringify(JSON.parse(args.bodyJson)) } catch { throw new Error('bodyJson must be valid JSON.') }
        } else if (bodies[0] === 'bodyText') {
          body = args.bodyText
          headers['content-type'] ??= 'text/plain; charset=utf-8'
        } else if (bodies[0] === 'bodyBase64') {
          if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(args.bodyBase64)) throw new Error('bodyBase64 must be valid padded base64.')
          body = Buffer.from(args.bodyBase64, 'base64')
          headers['content-type'] ??= 'application/octet-stream'
        }
        return managerRequest(config, pathname, { method, headers, ...(body !== undefined ? { body } : {}) }, exec.signal, dependencies)
      } },
  ]
  return definitions.map(definition => ({ ...definition, output, timeoutMs,
    async execute(args, exec) {
      return prepareManagerMedia(await definition.execute(args, exec), exec, dependencies)
    },
  }))
}
function promptText(config) {
  return [
    '[RabiRoute DSH 主 Agent]',
    'Rabi 是计划、记忆、会话、消息和人格的唯一业务真源；不要在本会话里复制第二份业务真源。',
    '三个入口：rabiroute_agent_threads（会话发现、创建、绑定、投递、读取）、rabiroute_agent_send（消息端发送与渠道回执）、rabiroute_manager_api（其余全部 Rabi 接口）。外发必须走 rabiroute_agent_send；最终文本不算已发送。',
    RABIROUTE_API_DISCOVERY_PROMPT,
    '需要用户查看电脑或手动操作时，先从 GET /api/computers 确认准确 instanceId 和可选的 ownerDeviceId，再用 GET /api/computers/<编码instanceId>/handoff 确认入口。成功后在可见回复中说明要查或要做的事，另起一段输出 rabi-computer 围栏代码块，正文为只含 instanceId 和可选 ownerDeviceId 的 JSON 对象。把卡片发在请求用户选择或确认之前，避免让用户自行找电脑。',
    '检索顺序：涉及「我之前说过／记得／计划／其他会话／历史消息／内部配置」时先查 Rabi（manager.search、rabiroute_agent_threads、记忆与计划接口）；Rabi 无结果或确认属于外部公开信息，再用 web_search。不要用网页搜索补内部记忆。',
    '存储写入传稳定 Idempotency-Key 与适用的强 ETag If-Match；回执不确定时保留原键和原正文先读回，不自动重发；412 重新读后确认原意再用新键与新 ETag。调用能力不扩大用户授权：外发、设备动作、删除与付费遵守 Rabi Action Gate。',
    '工具映射、设备与桌宠接口细节、连接诊断见 skill `dsh-rabi-tools`，按需加载，不从记忆拼路径。',
    config.localAgentUnrestricted ? '本地回环请求直接使用配置或 Host 发布的地址，不做请求前后的 HTTP 身份核验；远程地址仍逐次核对身份。' : config.managerBaseUrl ? 'Rabi Manager 使用插件显式配置的完整地址并逐次核对身份。' : 'Rabi Manager 每项操作从 Host 动态发现并核对 /meta，不使用历史端口。',
  ].join('\n')
}
// One composition point for DSH lifecycle and model context hooks.
// Keep native prompt slots for cache-only snapshots so no network work enters prompt assembly.
function installDshHooks(ctx, resolved, statusCache, status) {
  if (resolved.agentHooksEnabled !== false) ctx.inject(['sessionProjections', 'workingDirectory'], runtime => {
    const hooks = installNativeHooks(runtime, resolved)
    runtime.effect(() => runtime.provide('rabiAgentHooks', hooks))
  })
  if (resolved.planContextEnabled !== false) ctx.inject(['systemPrompt'], runtime => installPlanContext(runtime, statusCache, resolved))
  if (resolved.runningSessionsEnabled !== false) ctx.inject(['systemPrompt'], runtime => {
    const sessions = createRunningSessionsCache(resolved)
    installRunningSessions(runtime, resolved, sessions)
    runtime.effect(() => () => sessions.dispose())
  })
  if (resolved.planResourcesEnabled !== false) ctx.inject(['systemPrompt', 'tools', 'attachments'], runtime => {
    installPlanResources(runtime, resolved, statusCache)
    status.tools.push('rabiroute_plan_resources')
    runtime.effect(() => () => { status.tools = status.tools.filter(name => name !== 'rabiroute_plan_resources') })
  })
}

export function apply(ctx, config = {}) {
  ctx.inject(['agentPresets'], runtime => {
    runtime.effect(() => runtime.agentPresets.register(rabiAssistantPreset))
  })
  const status = createRabiRouteAgentRuntimeStatus(config)
  const resolved = { ...config, managerBaseUrl: status.managerBaseUrl, enforceAgentCommunication: status.enforceAgentCommunication, requestTimeoutMs: status.requestTimeoutMs }
  ctx.effect(() => ctx.provide('rabiHost', createHostController(resolved, { managerStatus: (signal, descriptor) => managerRequest(resolved, '/meta', { method: 'GET' }, signal, descriptor ? { hostStatus: async () => descriptor } : {}) })))
  const statusCache = createPlanStatusCache(resolved)
  ctx.effect(() => () => statusCache.dispose())
  installDshHooks(ctx, resolved, statusCache, status)
  ctx.inject(['webServer', 'sessionController'], web => {
    const read = createWorkspacePlans(resolved, async signal => (await web.sessionController.list({}, signal)).items)
    web.webServer.register({ kind: 'exact', path: WORKSPACE_PLANS_PATH, handler: createWorkspacePlansHandler(read) })
    const advance = createPlanAdvanceHost(resolved, async () => (await web.sessionController.list({})).items, read)
    web.webServer.register({ kind: 'exact', path: PLAN_ADVANCE_PATH, handler: advance.handler })
    web.on('session/event', (session, event) => { if (event.type === 'turn/end') advance.enqueue({ trigger: 'idle', sessionId: session.id }) })
    web.effect(() => { advance.start(); return () => advance.dispose() })
  })
  // Rabi has no DSH CORS policy. Optional same-origin routes adapt its plan,
  // window navigation, TTS and ASR APIs for the browser.
  ctx.inject(['webServer'], web => {
    web.webServer.register({ kind: 'exact', path: COMPUTER_HANDOFF_PATH, handler: createComputerHandoffHandler(resolved) })
    web.webServer.register({ kind: 'exact', path: PLAN_STATUS_PATH, handler: createPlanStatusHandler(statusCache) })
    const eventRelay = createPlanEventRelay(resolved, statusCache)
    web.effect(() => () => eventRelay.dispose())
    web.webServer.register({ kind: 'exact', path: PLAN_EVENTS_PATH, handler: eventRelay.handler })
    web.webServer.register({ kind: 'exact', path: PLAN_PANEL_PATH, handler: createPlanPanelHandler(resolved) })
    web.webServer.register({ kind: 'exact', path: LOCATE_AGENT_PATH, handler: createLocateAgentHandler(resolved) })
    web.webServer.register({ kind: 'exact', path: SPEECH_PATH, handler: createSpeechHandler(resolved) })
    web.webServer.register({ kind: 'exact', path: SPEECH_ASR_PATH, handler: createAsrHandler(resolved) })
  })
  if (config.workspaceSkillsEnabled !== false) ctx.inject(['skills'], runtime => {
    runtime.skills.registerProvider(control => createWorkspaceSkillProvider(resolved, control))
  })
  ctx.inject(['tools', 'systemPrompt'], runtime => {
    runtime.systemPrompt.section({ name: 'rabiroute:agent-contract', order: 25, text: promptText(resolved) })
    for (const definition of toolDefinitions(resolved, { resolveAttachments: () => runtime.get?.('attachments'), resolveLlm: () => runtime.get?.('llm') })) runtime.tools.register(definition)
    if (resolved.enforceAgentCommunication) runtime.on('tools/pre-execute', (exec, next) => {
      if (!SHELL_TOOLS.has(exec.name)) return next()
      if (/\/api\/agent\/(?:threads|send)|session\.prompt/i.test(JSON.stringify(exec.arguments || {}))) return Promise.resolve({ kind: 'deny', reason: 'Use the RabiRoute plugin tools for Agent communication and external sending.' })
      return next()
    })
    status.active = true
  })
  return status
}
export const internals = { normalizeThreadRequest, promptText, toolDefinitions, validatePath, requestHeaders, createPlanPanelHandler, PLAN_PANEL_PATH, createLocateAgentHandler, LOCATE_AGENT_PATH, createAsrHandler, SPEECH_ASR_PATH, renderRunningSessions }
