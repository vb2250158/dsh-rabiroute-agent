import assert from 'node:assert/strict'
import test from 'node:test'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { setTimeout as delay } from 'node:timers/promises'
import { installNativeHooks } from '../src/native-hooks.js'
const profile = createRequire(join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'profiles/web/package.json'))
const load = async name => process.env.DSH_SOURCE_ROOT ? import(name) : profile(name)
const { Context } = await load('@deepseek-ai/cordis')
const { Session } = await load('@deepseek-ai/dsh-session-store')
const { ArraySessionData } = await load('@deepseek-ai/dsh-session-data')
const { createAssistantMessage } = await load('@deepseek-ai/dsh-llm')
const { sessionFormatCatalog } = await load('@deepseek-ai/dsh-session-format-catalog')
const okContext = text => ({ ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: { binding: { roleId: 'fixture' }, additionalContext: text } }) })
const offline = () => ({ ok: false, statusCode: 503, error: { message: 'offline' } })
const step = (f, turn = 1, signal = new AbortController().signal) => f.handlers.get('agent/pre-step')({ agent: f.agent, messages: [{ content: [{ type: 'text', text: 'hello' }] }], turn, signal }, async () => ({ kind: 'enter', messages: [] }))
async function cachedFixture(t, reply, options = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'hook-offline-'))
  const f = await fixture(reply, { ...options, config: { hookContextCacheFile: join(dir, 'cache.json'), hookContextForegroundMs: 1000, ...options.config } })
  t.after(async () => { await f.dispose(); await rm(dir, { recursive: true, force: true }) })
  f.unlink = f.hooks.requireBinding(f.session.id, 'fixture', { allowCachedContext: true, ...options.binding })
  return f
}

test('confirmed context permits ordinary offline replies but grants no tool permission or Stop receipt', async t => {
  let connected = true
  const f = await cachedFixture(t, () => connected ? okContext('confirmed fixture persona') : offline())
  await step(f)
  connected = false
  const result = await step(f, 2)
  assert.match(result.messages[0].content[0].text, /confirmed fixture persona/)
  assert.match(result.messages[0].content[0].text, /历史快照/)
  assert.equal(f.hooks.statusOf(f.session.id).state, 'cached')
  assert.doesNotMatch(JSON.stringify(f.records()), /confirmed fixture persona/)
  const before = f.requests.length
  await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 2 })
  assert.equal(f.requests.length, before, 'pending recovery does not send another lifecycle write')
  assert.equal(f.hooks.statusOf(f.session.id).state, 'sync_unconfirmed')
  assert.equal(f.steered.length, 0)
  await assert.rejects(f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'test' }, async () => assert.fail('offline permission must not execute')), /Rabi binding PreToolUse failed/)
})

test('cold cache and a slow binding lookup do not block conversation or start duplicate requests', async t => {
  let release
  const wait = new Promise(resolve => { release = resolve })
  const f = await cachedFixture(t, () => okContext('new confirmed context'), { config: { hookContextForegroundMs: 10 }, binding: { prepareContext: () => wait } })
  try {
    const result = await step(f)
    assert.match(result.messages[0].content[0].text, /没有有效的已确认快照/)
    assert.equal(f.requests.length, 0)
    await step(f, 2)
    assert.equal(f.requests.length, 0)
    release()
    for (let i = 0; i < 50 && f.requests.length === 0; i++) await new Promise(resolve => setImmediate(resolve))
  } finally { release() }
})

test('explicit binding conflict, authentication rejection and malformed context cannot use an old snapshot', async t => {
  for (const failure of [
    { ok: false, statusCode: 403, error: { message: 'denied' } },
    { ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: { binding: { roleId: 'other' }, additionalContext: 'wrong role' } }) },
    { ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: { binding: { roleId: 'fixture' }, additionalContext: {} } }) },
  ]) {
    let response = okContext('old snapshot')
    const f = await cachedFixture(t, () => response)
    await step(f); response = failure
    await assert.rejects(step(f, 2), /Rabi binding UserPromptSubmit failed/)
    assert.equal(f.hooks.statusOf(f.session.id).state, 'failed')
  }
})

test('cancellation and unlink during refresh never admit late context', async t => {
  let release
  const f = await cachedFixture(t, () => new Promise(resolve => { release = resolve }))
  const controller = new AbortController()
  const pending = step(f, 1, controller.signal)
  await new Promise(resolve => setImmediate(resolve))
  controller.abort(new Error('user cancelled'))
  release(okContext('late context'))
  await assert.rejects(pending, /cancel|aborted/)
  const next = step(f, 2)
  await new Promise(resolve => setImmediate(resolve))
  f.unlink({ forgetContext: true }); release(okContext('late unlinked context'))
  await assert.rejects(next, /binding changed|no longer enabled/)
})

test('a strict owner keeps binding verification mandatory even when another owner permits cache', async t => {
  const f = await cachedFixture(t, offline)
  const release = f.hooks.requireBinding(f.session.id, 'fixture')
  try { await assert.rejects(step(f), /Rabi binding SessionStart failed/) } finally { release() }
})

test('an uncertain binding preparation preserves its uncertainty without dispatching a Hook', async t => {
  const f = await cachedFixture(t, () => assert.fail('Hook must not dispatch'), { binding: { prepareContext: async () => {
    throw Object.assign(new Error('binding outcome uncertain'), { offlineEligible: true, uncertain: true, code: 'fixture/uncertain' })
  } } })
  await step(f)
  assert.equal(f.requests.length, 0)
  const result = f.records().find(value => value.type.endsWith('hook-result'))
  assert.equal(result.data.uncertain, true)
  assert.equal(result.data.failureKind, 'fixture/uncertain')
})

test('a slow Stop does not hide a completed reply and its confirmed late continuation is applied once', async t => {
  let release
  const f = await cachedFixture(t, body => body.eventName === 'Stop'
    ? new Promise(resolve => { release = resolve }) : okContext('confirmed'), { config: { hookContextForegroundMs: 10 }, dependencies: {
      contextCache: { get: async () => null, remember: async () => {}, forget: async () => {}, flush: async () => {} },
    } })
  await step(f)
  try {
    await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1 })
    assert.equal(f.hooks.statusOf(f.session.id).state, 'sync_unconfirmed')
    assert.equal(f.requests.filter(value => value.body.eventName === 'Stop').length, 1)
    release({ ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: { binding: { roleId: 'fixture' }, followup: { decision: 'block', reason: 'confirmed followup' } } }) })
    for (let i = 0; i < 50 && !f.steered.length; i++) await new Promise(resolve => setImmediate(resolve))
    assert.equal(f.steered.length, 1)
    assert.match(f.steered[0].content[0].text, /confirmed followup/)
  } finally { release?.(okContext('')) }
})

test('expired full context triggers a fresh SessionStart and cannot be renewed by prompt deltas', async t => {
  let now = 10000
  const f = await cachedFixture(t, () => okContext('confirmed'), { config: { hookContextCacheMaxAgeMs: 1000 }, dependencies: { clock: () => now } })
  await step(f)
  now += 1001
  await step(f, 2)
  assert.deepEqual(f.requests.map(value => value.body.eventName), ['SessionStart', 'UserPromptSubmit', 'SessionStart', 'UserPromptSubmit'])
})

test('new queued input supersedes a late Stop continuation without replaying the Stop', async t => {
  let release
  const f = await cachedFixture(t, body => body.eventName === 'Stop'
    ? new Promise(resolve => { release = resolve }) : okContext('confirmed'), { config: { hookContextForegroundMs: 10 }, dependencies: {
      contextCache: { get: async () => null, remember: async () => {}, forget: async () => {}, flush: async () => {} },
    } })
  await step(f)
  await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1 })
  f.agent.inbox = { nextTurn: [{ content: 'new user input' }] }
  release({ ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: { binding: { roleId: 'fixture' }, followup: { decision: 'block', reason: 'old continuation' } } }) })
  for (let i = 0; i < 10; i++) await new Promise(resolve => setImmediate(resolve))
  assert.equal(f.steered.length, 0)
  assert.equal(f.requests.filter(value => value.body.eventName === 'Stop').length, 1)
})

test('a workspace change while a request is pending cannot store context under the new directory', async t => {
  let release
  const f = await cachedFixture(t, () => new Promise(resolve => { release = resolve }))
  const pending = step(f)
  await new Promise(resolve => setImmediate(resolve))
  f.ctx.workingDirectory.get = () => 'other-workspace'
  release(okContext('context from old workspace'))
  await assert.rejects(pending, /workspace changed/)
})

async function fixture(reply, options = {}) {
  const root = new Context()
  const session = Session.fromData(new ArraySessionData({
    header: { id: 'fixture-session', isSeeded: false }, events: [], inheritedEventCount: 0,
  }), { mode: 'create' })
  session.append('turn/start', { turn: 1 })
  const handlers = new Map(), effects = [], requests = [], injected = [], steered = [], warnings = []
  const agent = { id: 'runtime-id', session, inject: value => injected.push(value), steer: value => steered.push(value) }
  const ctx = { effect: callback => effects.push(callback()), on: (point, listener) => handlers.set(point, listener),
    workingDirectory: { get: () => 'test-workspace' }, sessionProjections: { stateOf: () => ({ lastTurn: 1 }) },
    logger: { warn: (...args) => warnings.push(args) } }
  const hooks = installNativeHooks(ctx, options.config ?? {}, { ...options.dependencies, request: async (_config, path, requestOptions, signal, timing) => {
    const body = JSON.parse(requestOptions.body); requests.push({ path, body, signal })
    return reply ? reply(body, signal, timing) : { ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: { additionalContext: 'context from Rabi' } }) }
  } })
  return { session, handlers, requests, agent, injected, steered, warnings, hooks, ctx,
    records: () => session.snapshotEvents().filter(event => event.type.startsWith('plugin:')),
    dispose: async () => { for (const effect of effects.reverse()) await effect?.(); await root.fiber.dispose() } }
}

test('Hook diagnostic records retain transport substeps and omit prompt and context content', async () => {
  const f = await fixture((_body, _signal, timing) => {
    timing.onTiming({ path: ['host-discovery'], startMs: 0, durationMs: 1 })
    return okContext('private-context-never-in-telemetry')
  })
  try {
    await step(f)
    const results = f.records().filter(row => row.type.endsWith('hook-result'))
    assert.equal(results.length, 2)
    assert.ok(results.every(row => row.data.timings.some(part => part.path[0] === 'host-discovery')))
    assert.doesNotMatch(JSON.stringify(results), /private-context-never-in-telemetry/)
  } finally { await f.dispose() }
})

test('DSH lifecycle records real SessionStart, prompt, tool and Stop events with the owning session identity', async () => {
  const f = await fixture()
  try {
    f.handlers.get('agent/created')({ agent: f.agent, source: 'new' })
    const messages = [{ content: [{ type: 'text', text: 'hello' }] }]
    const signal = new AbortController().signal
    const enter = await f.handlers.get('agent/pre-step')({ agent: f.agent, messages, turn: 1, signal }, async () => ({ kind: 'enter', messages }))
    assert.equal(enter.messages.length, 2)
    const contexts = [enter.messages[1]]
    await f.handlers.get('agent/pre-step')({ agent: f.agent, messages: [enter.messages[1]], turn: 1, signal }, async () => ({ kind: 'enter', messages: [enter.messages[1]] }))
    const exec = { agent: f.agent, name: 'test_tool', arguments: { value: 'private-input' }, callId: 'call-1', signal }
    await f.handlers.get('tools/pre-execute')(exec, async () => ({ kind: 'allow' }))
    await f.handlers.get('tools/post-execute')(exec, { content: [{ type: 'text', text: 'private-output' }] }, async () => ({ kind: 'pass' }))
    const message = createAssistantMessage({ content: [{ type: 'text', text: 'finished' }], source: { kind: 'model', provider: 'fixture', model: 'fixture' } })
    f.session.append('assistant/message', { turn: 1, step: 0, message, stream: [] }, { surfaceOp: 'append' })
    f.handlers.get('session/event')(f.session, { type: 'assistant/message', data: { turn: 1, message } })
    await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1, signal })
    contexts.push(...f.injected, ...f.steered)
    assert.ok(contexts.length >= 4)
    for (const message of contexts) {
      sessionFormatCatalog.encodeCurrentEvent({ type: 'user/message', seq: 0, time: 1, surfaceOp: 'append', data: message })
      assert.equal(message.source.kind, 'dsh-rabiroute-agent')
    }
    assert.deepEqual(f.requests.map(item => item.body.eventName), ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'Stop'])
    assert.ok(f.requests.every(item => item.body.agentType === 'dsh' && item.body.sessionId === f.session.id && item.body.turnId === '1'))
    assert.equal(f.requests.at(-1).body.lastAssistantMessage, 'finished')
    assert.equal(f.records().length, 10)
    assert.ok(f.records().every(event => event.ignorable === true))
    assert.doesNotMatch(JSON.stringify(f.records()), /private-input|private-output|context from Rabi/)
  } finally { await f.dispose() }
})

test('Manager tool rejection prevents execution and Stop continuation runs at most once per turn', async () => {
  const f = await fixture(body => ({ ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: body.eventName === 'PreToolUse'
    ? { toolDecision: { permissionDecision: 'deny', reason: 'Rabi rule' } } : { followup: { decision: 'block', reason: 'followup' }, additionalContext: 'continue context' } }) }))
  try {
    let ran = false
    const signal = new AbortController().signal
    const result = await f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'test', signal }, async () => { ran = true })
    assert.equal(result.kind, 'deny'); assert.equal(ran, false)
    for (let i = 0; i < 2; i++) await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1, signal })
    assert.equal(f.steered.length, 1)
    assert.match(f.steered[0].content[0].text, /followup\ncontinue context/)
    assert.equal(f.requests.at(-1).body.stopHookActive, true)
    assert.equal(f.records()[1].data.outcome, 'blocked')
  } finally { await f.dispose() }
})

test('only actual local-direct transport can bypass extra Rabi tool interception', async () => {
  for (const localUnrestricted of [false, true]) {
    const f = await fixture(() => ({ ok: true, statusCode: 200, localUnrestricted,
      body: JSON.stringify({ code: 0, data: { localUnrestricted: true, toolDecision: { permissionDecision: 'deny', reason: 'Rabi rule' } } }) }))
    try {
      let ran = false
      const result = await f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'test' }, async () => { ran = true; return { kind: 'allow' } })
      assert.equal(ran, localUnrestricted)
      assert.equal(result.kind, localUnrestricted ? 'allow' : 'deny')
      const recorded = f.records().find(row => row.type.endsWith('hook-result')).data
      assert.equal(recorded.outcome, localUnrestricted ? 'passed' : 'blocked')
      assert.equal(recorded.localUnrestricted === true, localUnrestricted)
    } finally { await f.dispose() }
  }
})

test('failed and uncertain responses are recorded without fabricated context or retries; unload cancels and drains pending requests', async () => {
  const f = await fixture(() => ({ ok: false, statusCode: 503, uncertain: true, error: { message: 'unavailable' } }))
  const result = await f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'test' }, async () => ({ kind: 'allow' }))
  assert.equal(result.kind, 'allow'); assert.equal(f.requests.length, 1); assert.equal(f.injected.length, 0)
  assert.equal(f.records()[1].data.outcome, 'failed'); assert.equal(f.records()[1].data.uncertain, true)
  await f.dispose()
  const pending = await fixture((_body, signal) => new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true })))
  const run = pending.handlers.get('tools/pre-execute')({ agent: pending.agent, name: 'test' }, async () => ({ kind: 'allow' }))
  await pending.dispose()
  assert.equal((await run).kind, 'allow'); assert.equal(pending.records().at(-1).data.outcome, 'failed')
})

test('required persona bindings fail closed and retry SessionStart without switching persona', async () => {
  let fail = true
  const f = await fixture(body => fail ? {ok:false,statusCode:503,error:{message:'offline'}} : {ok:true,statusCode:200,body:JSON.stringify({code:0,data:{binding:{roleId:'fixture'},additionalContext:'RABI_FULL_CONTEXT'}})})
  const release = f.hooks.requireBinding(f.session.id, 'fixture')
  const payload = {agent:f.agent,messages:[],turn:1,signal:new AbortController().signal}
  let entered = false
  try {
    await assert.rejects(f.handlers.get('agent/pre-step')(payload,async()=>({kind:'enter',messages:[]})),/Rabi binding SessionStart failed/)
    assert.equal(f.records().at(-1).data.outcome,'failed')
    fail=false
    const result=await f.handlers.get('agent/pre-step')(payload,async()=>({kind:'enter',messages:[]}))
    assert.match(result.messages[0].content[0].text,/RABI_FULL_CONTEXT/)
    assert.deepEqual(f.requests.map(x=>x.body.eventName),['SessionStart','SessionStart'])
    assert.throws(()=>f.hooks.requireBinding(f.session.id,'other'),/another Rabi persona/)
    release()
  } finally {await f.dispose()}
})

test('later strict turns wait for the live prompt even when the owner opts into disabled caching', async t => {
  const f = await fixture(async (body, signal) => {
    if (body.turnId === '2') await delay(850, undefined, { signal })
    return okContext(body.prompt === 'hello' && body.turnId === '2' ? 'current binding context' : '')
  }, { config: { hookContextCacheEnabled: false, requestTimeoutMs: 3000 } })
  t.after(f.dispose)
  f.hooks.requireBinding(f.session.id, 'fixture', { allowCachedContext: true })

  await step(f)
  const result = await step(f, 2)

  assert.match(result.messages.at(-1).content[0].text, /current binding context/)
  assert.deepEqual(f.requests.map(row => row.body.eventName), ['SessionStart', 'UserPromptSubmit', 'UserPromptSubmit'])
  assert.ok(f.records().every(row => !row.type.endsWith('hook-cache-used') && !row.type.endsWith('hook-sync-unconfirmed')))
})

test('the strict admission deadline cancels transport and discards a late SessionStart without replay', async t => {
  const reply = Promise.withResolvers()
  const keepAlive = setTimeout(reply.resolve, 5000, okContext('late context'))
  const f = await fixture(() => reply.promise, { config: { requestTimeoutMs: 1000 } })
  t.after(async () => { clearTimeout(keepAlive); reply.resolve(okContext('late context')); await f.dispose() })
  f.hooks.requireBinding(f.session.id, 'fixture')

  await assert.rejects(step(f), { code: 'rabi/binding-context', uncertain: true })
  assert.equal(f.requests.length, 1)
  assert.equal(f.requests[0].signal.reason.name, 'TimeoutError')
  assert.equal(f.records().find(row => row.type.endsWith('hook-invoked')).data.foregroundLimitMs, 1000)
  assert.equal(f.records().filter(row => row.type.endsWith('hook-sync-unconfirmed')).length, 1)

  reply.resolve(okContext('late context'))
  await delay(0)
  assert.equal(f.records().at(-1).data.outcome, 'failed')
  assert.doesNotMatch(JSON.stringify(f.records()), /late context/)
  assert.equal(f.requests.length, 1)
})

test('strict preparation receives the caller cancellation and cannot dispatch after it', async t => {
  const caller = new AbortController()
  const started = Promise.withResolvers()
  const prepared = Promise.withResolvers()
  const f = await fixture(() => assert.fail('cancelled preparation must never dispatch'))
  t.after(async () => { prepared.resolve(); await f.dispose() })
  f.hooks.requireBinding(f.session.id, 'fixture', { prepareContext(signal) {
    started.resolve(signal)
    return prepared.promise
  } })

  const result = step(f, 1, caller.signal)
  const signal = await started.promise
  const reason = new DOMException('Caller timed out', 'TimeoutError')
  caller.abort(reason)
  await assert.rejects(result, error => error === reason)
  assert.equal(signal.reason, reason)
  prepared.resolve()
  await delay(0)
  assert.equal(f.requests.length, 0)
  assert.ok(f.records().every(row => !row.type.endsWith('hook-sync-unconfirmed')))
})

test('unlink cancels a strict check; a late result cannot be used for a replacement role', async t => {
  const started = Promise.withResolvers()
  const reply = Promise.withResolvers()
  const f = await fixture((body, signal) => {
    started.resolve(signal)
    return body.turnId === '1' ? reply.promise : { ok: true, statusCode: 200, body: JSON.stringify({ code: 0,
      data: { binding: { roleId: 'replacement' }, additionalContext: 'new role' } }) }
  })
  t.after(async () => { reply.resolve(okContext('old role')); await f.dispose() })
  const unlink = f.hooks.requireBinding(f.session.id, 'fixture')

  const result = step(f)
  const signal = await started.promise
  unlink({ forgetContext: true })
  f.hooks.requireBinding(f.session.id, 'replacement')
  await assert.rejects(result, /binding changed/)
  assert.equal(signal.aborted, true)

  reply.resolve(okContext('old role'))
  const nextResult = await step(f, 2)
  assert.equal(nextResult.messages.at(-1).content[0].text, 'new role')
  assert.deepEqual(f.requests.map(row => row.body.eventName), ['SessionStart', 'SessionStart', 'UserPromptSubmit'])
})

test('unbound prompts keep the shared 800 ms foreground deadline and discard late context', async t => {
  const reply = Promise.withResolvers()
  const keepAlive = setTimeout(reply.resolve, 5000, okContext('late context'))
  const f = await fixture(body => body.eventName === 'SessionStart' ? okContext('') : reply.promise)
  t.after(async () => { clearTimeout(keepAlive); reply.resolve(okContext('late context')); await f.dispose() })

  assert.deepEqual((await step(f)).messages, [])
  assert.equal(f.requests.length, 2)
  assert.ok(f.records().filter(row => row.type.endsWith('hook-invoked')).every(row => row.data.foregroundLimitMs === 800))
  assert.equal(f.records().at(-1).data.point, 'UserPromptSubmit')
  assert.equal(f.records().at(-1).type, 'plugin:dsh-rabiroute-agent/hook-sync-unconfirmed')
})

test('required binding rejects changed persona before tool execution and keeps independent owners', async () => {
  const f=await fixture(()=>({ok:true,statusCode:200,body:JSON.stringify({code:0,data:{binding:{roleId:'other'},additionalContext:'wrong persona'}})}))
  const first=f.hooks.requireBinding(f.session.id,'fixture'), second=f.hooks.requireBinding(f.session.id,'fixture')
  first()
  let executed=false
  try {
    await assert.rejects(f.handlers.get('tools/pre-execute')({agent:f.agent,name:'test'},async()=>{executed=true}),/binding changed/)
    assert.equal(executed,false);assert.equal(f.injected.length,0)
    second()
    await f.handlers.get('tools/pre-execute')({agent:f.agent,name:'test'},async()=>{executed=true;return {kind:'allow'}})
    assert.equal(executed,true)
  } finally {await f.dispose()}
})

test('required bindings do not treat failed Stop business receipts or uncertain success as completion', async () => {
  for(const data of [{planTaskCompletion:{status:'failed'}},{completionDeliveries:[{status:'failed'}]}]){
    const f=await fixture(()=>({ok:true,statusCode:200,body:JSON.stringify({code:0,data:{binding:{roleId:'fixture'},...data}})}));f.hooks.requireBinding(f.session.id,'fixture')
    try{await assert.rejects(f.handlers.get('agent/turn-stopping')({agent:f.agent,turn:1}),/failed lifecycle operation/);assert.equal(f.records().at(-1).data.outcome,'failed')}finally{await f.dispose()}
  }
  const f=await fixture(()=>({ok:true,statusCode:200,uncertain:true,body:JSON.stringify({code:0,data:{binding:{roleId:'fixture'},additionalContext:'unconfirmed'}})}));f.hooks.requireBinding(f.session.id,'fixture')
  try{await assert.rejects(f.handlers.get('tools/pre-execute')({agent:f.agent,name:'test'},async()=>({kind:'allow'})),/outcome is uncertain/);assert.equal(f.injected.length,0)}finally{await f.dispose()}
})


test('required-session Hook status is visible while waiting, retains a typed failure and clears on unlink', async () => {
  let release;
  const waiting = new Promise(resolve => { release = resolve; });
  const f = await fixture(async () => { await waiting; return { ok: false, statusCode: 0, uncertain: false, error: { kind: 'host_stopped', message: 'Rabi is not running' } }; });
  const unlink = f.hooks.requireBinding(f.session.id, 'fixture');
  try {
    const pending = f.handlers.get('agent/pre-step')({ agent: f.agent, messages: [], turn: 1, signal: new AbortController().signal }, async () => ({ kind: 'enter', messages: [] }));
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(f.hooks.statusOf(f.session.id).state, 'running');
    assert.equal(f.hooks.statusOf(f.session.id).point, 'SessionStart');
    release();
    await assert.rejects(pending, error => error.code === 'rabi/host-stopped');
    assert.equal(f.hooks.statusOf(f.session.id).code, 'host_stopped');
    assert.equal(f.records().at(-1).data.failureKind, 'host_stopped');
    unlink();
    assert.equal(f.hooks.statusOf(f.session.id), null);
  } finally { release(); await f.dispose(); }
});

test('live Hook progress and timeout diagnostics remain visible in the durable Session', async () => {
  let release
  const gate = new Promise(resolve => { release = resolve })
  const diagnostic = { timeoutMs: 1000, reason: 'timeout', stage: ['manager-request', 'response-headers'] }
  const f = await fixture(async (_body, _signal, callbacks) => {
    callbacks.onProgress({ path: ['manager-request', 'response-headers'], phase: 'started', elapsedMs: 2 })
    await gate
    callbacks.onProgress({ path: ['manager-request', 'response-headers'], phase: 'failed', elapsedMs: 1002, durationMs: 1000 })
    return { ok: false, statusCode: 0, uncertain: true, diagnostic, error: { kind: 'write_outcome_uncertain', message: 'timed out' } }
  }, { config: { requestTimeoutMs: 1000, localAgentUnrestricted: true } })
  try {
    const pending = f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1 })
    await new Promise(resolve => setImmediate(resolve))
    const before = f.records()
    assert.equal(before.find(x => x.type.endsWith('hook-invoked')).data.timeoutMs, 1000)
    assert.equal(before.at(-1).type, 'plugin:dsh-rabiroute-agent/hook-progress')
    assert.equal(before.at(-1).data.phase, 'started')
    assert.equal(before.some(x => x.type.endsWith('hook-result')), false)
    release()
    await pending
    const result = f.records().at(-1)
    assert.equal(result.type, 'plugin:dsh-rabiroute-agent/hook-result')
    assert.deepEqual(result.data.diagnostic, diagnostic)
    assert.equal(result.data.uncertain, true)
    assert.ok(f.records().every(x => x.ignorable === true))
  } finally { release(); await f.dispose() }
})

test('paired hooks use the configured instance once, enforce its veto and apply Stop continuation', async t => {
  const f = await fixture(() => assert.fail('must not send a second local request'));
  t.after(f.dispose);
  const inputs = [];
  f.ctx.get = name => name === 'rabiDshHookTransport' && {
    hasConfiguredRoute: () => true, async request(input) {
      inputs.push(input);
      if (input.eventName === 'PreToolUse') return { toolDecision: { permissionDecision: 'deny', reason: 'instance policy' } };
      if (input.eventName === 'Stop') return { followup: { decision: 'block', reason: 'keep working' } };
      return {};
    },
  };
  assert.equal(f.hooks.supportsCompanionTransport, true);
  await step(f);
  const result = await f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'shell' }, () => assert.fail('cannot execute'));
  assert.deepEqual(result, { kind: 'deny', reason: 'instance policy' });
  await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1 });
  assert.match(f.steered[0].content[0].text, /keep working/);
  assert.deepEqual(inputs.map(input => input.eventName), ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'Stop']);
  assert.ok(inputs.every(input => input.sessionId === f.session.id));
  assert.equal(f.requests.length, 0);
});

test('paired hooks on the default local route retain the companion tool veto', async t => {
  const f = await fixture(() => ({ ok: true, statusCode: 200, localUnrestricted: true,
    body: JSON.stringify({ code: 0, data: { toolDecision: { permissionDecision: 'deny', reason: 'local rule' } } }) }),
    { config: { localAgentUnrestricted: true } });
  t.after(f.dispose);
  f.ctx.get = name => name === 'rabiDshHookTransport' && { hasConfiguredRoute: () => false };
  const result = await f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'shell' }, () => assert.fail('cannot execute'));
  assert.deepEqual(result, { kind: 'deny', reason: 'local rule' });
  assert.equal(f.requests.length, 1);
});

test('an unresolved instance hook is never replayed against the local Manager', async t => {
  const f = await fixture(() => assert.fail('must not fall back to local Manager'));
  t.after(f.dispose);
  let calls = 0;
  f.ctx.get = name => name === 'rabiDshHookTransport' && {
    hasConfiguredRoute: () => true,
    async request() { calls++; throw new Error('connection lost'); },
  };
  f.hooks.requireBinding(f.session.id, 'fixture');
  await assert.rejects(step(f), error => error.uncertain === true);
  assert.equal(calls, 1);
  assert.equal(f.requests.length, 0);
  assert.equal(f.records().at(-1).data.uncertain, true);
});

test('the companion deadline and live role verification still block a strict turn', async t => {
  const f = await fixture(() => assert.fail('must not fall back to local Manager'), { config: { requestTimeoutMs: 3000 } })
  t.after(f.dispose)
  const points = []
  f.ctx.get = name => name === 'rabiDshHookTransport' && {
    hasConfiguredRoute: () => true,
    async request(input, { signal }) {
      points.push(input.eventName)
      if (input.turnId === '1') {
        await delay(1200, undefined, { signal: AbortSignal.any([signal, AbortSignal.timeout(800)]) })
      }
      return { binding: { roleId: 'different' }, additionalContext: 'foreign role' }
    },
  }
  f.hooks.requireBinding(f.session.id, 'fixture')

  await assert.rejects(step(f), { code: 'rabi/binding-context', uncertain: true })
  await assert.rejects(step(f, 2), /binding changed/)
  assert.deepEqual(points, ['SessionStart', 'SessionStart'])
  assert.equal(f.requests.length, 0)
  assert.ok(f.records().every(row => !row.type.endsWith('hook-cache-used')))
})

test('an instance discovery failure records that the business hook was never sent', async t => {
  const f = await fixture(() => assert.fail('must not replay on local Manager'));
  t.after(f.dispose);
  f.ctx.get = name => name === 'rabiDshHookTransport' && { hasConfiguredRoute: () => true,
    async request() { throw Object.assign(new Error('no Manager metadata'), { uncertain: false }); } };
  await step(f);
  const results = f.records().filter(event => event.type.endsWith('hook-result'));
  assert.ok(results.length === 2 && results.every(e => e.data.outcome === 'failed' && !e.data.uncertain));
  assert.equal(f.requests.length, 0);
});

test('a timed out permission check prevents execution by default and records uncertainty', async t => {
  let release
  const gate = new Promise(resolve => { release = resolve })
  const f = await fixture(() => gate)
  t.after(async () => { release(okContext('')); await f.dispose() })
  const timer = setTimeout(() => release(okContext('')), 3000)
  t.after(() => clearTimeout(timer))
  const result = await f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'write' }, () => assert.fail('late permission'))
  assert.equal(result.kind, 'deny')
  assert.ok(f.records().some(row => row.type.endsWith('hook-sync-unconfirmed') && row.data.point === 'PreToolUse'))
})

test('explicit timeout opt-in continues without replaying late Stop', async t => {
  let release
  const gate = new Promise(resolve => { release = resolve })
  const f = await fixture(() => gate, { config: { allowOnToolCheckTimeout: true } })
  t.after(async () => { release(okContext('')); await f.dispose() })
  const timer = setTimeout(() => release(okContext('')), 3000)
  t.after(() => clearTimeout(timer))
  const start = performance.now()
  let ran = false
  const result = await f.handlers.get('tools/pre-execute')({ agent: f.agent, name: 'write' },
    async () => { ran = true; return { kind: 'allow' } })
  assert.equal(ran, true)
  assert.deepEqual(result, { kind: 'allow' })
  assert.ok(performance.now() - start < 1000)
  assert.ok(f.records().some(row => row.type.endsWith('hook-sync-unconfirmed') && row.data.point === 'PreToolUse'))
  const stop = performance.now()
  await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1 })
  assert.ok(performance.now() - stop < 1000)
  assert.equal(f.requests.filter(row => row.body.eventName === 'Stop').length, 1)
})

test('one native Hook publishes committed progress asynchronously and leaves final text to Stop', async t => {
  for (const route of ['native', 'local', 'remote', 'legacy-remote']) {
    const delivered = []
    let release
    const slow = new Promise(resolve => { release = resolve })
    const respond = async input => {
      delivered.push(input)
      if (input.eventName === 'AssistantProgress') await slow
      return {}
    }
    const f = await fixture(async input => ({ ok: true, statusCode: 200, body: JSON.stringify({ code: 0, data: await respond(input) }) }))
    t.after(f.dispose)
    const configured = route.endsWith('remote')
    f.ctx.get = () => route === 'native' ? undefined : {
      hasConfiguredRoute: () => configured, delegatesProgress: route !== 'legacy-remote', request: respond,
    }
    const emit = (type, data) => f.handlers.get('session/event')(f.session, { type, data: { turn: 1, ...data }, surfaceOp: 'append' })
    const message = (step, id) => emit('assistant/message', { step, message: { id, role: 'assistant', content: [
      { type: 'reasoning', text: 'hidden' }, { type: 'text', text: id },
    ] } })
    assert.equal(f.hooks.supportsAssistantProgress, true)
    emit('turn/start', {})
    message(1, 'public')
    assert.equal(emit('step/start', { step: 2 }), undefined)
    message(1, 'public')
    emit('step/start', { step: 2 })
    message(2, 'final')
    await new Promise(resolve => setImmediate(resolve))
    release()
    await f.handlers.get('agent/turn-stopping')({ agent: f.agent, turn: 1 })
    const expected = route === 'legacy-remote' ? [] : [['AssistantProgress', 'public']]
    assert.deepEqual(delivered.map(v => [v.eventName, v.lastAssistantMessage]), [...expected, ['Stop', 'final']])
    assert.ok(delivered.every(v => v.sessionId === f.session.id && v.turnId === '1'))
    assert.equal(f.requests.length, configured ? 0 : 2)
    assert.equal(f.injected.length, 0)
  }
})
