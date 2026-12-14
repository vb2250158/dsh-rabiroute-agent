// Run plugin regressions against the current built source Host's public peers.
import { registerHooks } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.env.DSH_SOURCE_ROOT
const peers = new Map([
  ['@deepseek-ai/cordis', 'vendor/cordis/package.json'],
  ['@deepseek-ai/dsh-llm', 'packages/llm/llm/package.json'],
  ['@deepseek-ai/dsh-session', 'packages/core/session/package.json'],
  ['@deepseek-ai/dsh-session-store', 'packages/core/session-store/package.json'],
  ['@deepseek-ai/dsh-session-data', 'packages/core/session-data/package.json'],
  ['@deepseek-ai/dsh-session-format-catalog', 'packages/session/session-format-catalog/package.json'],
  ['@deepseek-ai/dsh-session-projection', 'packages/session/session-projection/package.json'],
  ['@deepseek-ai/dsh-session-persistence-jsonl', 'packages/session/session-persistence-jsonl/package.json'],
  ['@deepseek-ai/dsh-session-data-persisted', 'packages/session/session-data-persisted/package.json'],
  ['@deepseek-ai/dsh-system-prompt', 'packages/core/system-prompt/package.json'],
  ['@deepseek-ai/dsh-tool-registry-native', 'packages/core/tool-registry-native/package.json'],
  ['@deepseek-ai/dsh-agent', 'packages/core/agent/package.json'],
  ['@deepseek-ai/dsh-agent-loop', 'packages/core/agent-loop/package.json'],
  ['@deepseek-ai/schemastery', 'vendor/schemastery/package.json'],
  ['@deepseek-ai/dsh-tools', 'packages/core/tools/package.json'],
  ['@deepseek-ai/dsh-scope', 'packages/core/scope/package.json'],
])
registerHooks({
  resolve(specifier, context, nextResolve) {
    const peer = root && peers.get(specifier)
    return nextResolve(specifier, peer ? { ...context, parentURL: pathToFileURL(resolve(root, peer)).href } : context)
  },
})
