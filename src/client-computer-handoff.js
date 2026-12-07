import * as React from 'react'

const handoffLocales = {
  zh: { name: '电脑远控', loading: '正在读取电脑信息', failed: '暂时无法读取这台电脑', control: '远程控制', online: '在线', offline: '离线', unknown: '状态未知' },
  en: { name: 'Computer handoff', loading: 'Loading computer information', failed: 'Could not read this computer', control: 'Remote control', online: 'Online', offline: 'Offline', unknown: 'Status unknown' },
}
const handoffLocale = 'rabiroute-computer-handoff'

export function parseComputerHandoffFence(code) {
  try {
    const target = JSON.parse(code)
    if (!target || typeof target.instanceId !== 'string' || !target.instanceId.trim()
      || target.instanceId.length > 256 || Object.keys(target).some(key => key !== 'instanceId' && key !== 'ownerDeviceId')
      || (target.ownerDeviceId !== undefined && (typeof target.ownerDeviceId !== 'string'
        || !target.ownerDeviceId.trim() || target.ownerDeviceId.length > 256))) return null
    return target
  } catch { return null }
}

function ComputerHandoffCard({ instanceId, ownerDeviceId, t }) {
  const [result, setResult] = React.useState(null)
  React.useEffect(() => {
    const controller = new AbortController()
    const query = new URLSearchParams({ instanceId })
    if (ownerDeviceId) query.set('ownerDeviceId', ownerDeviceId)
    void (async () => {
      try {
        const response = await fetch('/rabiroute/computer-handoff?' + query, { signal: controller.signal, cache: 'no-store' })
        const card = response.ok ? (await response.json()).card : null
        if (!card || card.kind !== 'rabi.computer-handoff.v1' || card.instanceId !== instanceId
          || card.ownerDeviceId !== ownerDeviceId) throw new Error('Invalid computer handoff')
        const url = new URL(card.url)
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password
          || url.pathname !== '/' || url.search || !url.hash.startsWith('#/device-link?')) throw new Error('Invalid WebGUI link')
        if (!controller.signal.aborted) setResult({ ...card, url: url.href })
      } catch {
        if (!controller.signal.aborted) setResult(false)
      }
    })()
    return () => controller.abort()
  }, [instanceId, ownerDeviceId])
  const cardStyle = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12,
    marginBlock: 8, padding: '10px 12px', border: '1px solid var(--dsw-alias-line-primary)', borderRadius: 10,
    background: 'var(--dsw-alias-bg-elevated)', color: 'var(--dsw-alias-label-primary)' }
  return React.createElement('div', { style: cardStyle, role: 'group', 'aria-label': t('name') },
    result ? React.createElement('div', { style: { overflowWrap: 'anywhere' } },
      React.createElement('strong', null, result.name),
      React.createElement('div', { style: { color: 'var(--dsw-alias-label-secondary)' } },
        [result.platform, t(['online', 'offline'].includes(result.status) ? result.status : 'unknown')].filter(Boolean).join(' · ')))
      : React.createElement('span', { role: 'status' }, t(result === false ? 'failed' : 'loading')),
    result && React.createElement('a', { href: result.url, target: '_blank', rel: 'noopener noreferrer',
      style: { padding: '6px 10px', borderRadius: 8, border: '1px solid var(--dsw-alias-line-primary)',
        color: 'var(--dsw-alias-label-primary)', textDecoration: 'none' } }, t('control')))
}

export function ComputerHandoffFence({ code, streaming, children, t }) {
  const target = streaming ? null : parseComputerHandoffFence(code)
  return target ? React.createElement(ComputerHandoffCard, { ...target, t, key: JSON.stringify([target.ownerDeviceId, target.instanceId]) }) : children
}

export function registerComputerHandoff(ctx) {
  ctx.effect(() => ctx.locale.register(handoffLocale, handoffLocales))
  ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
    name: 'conversation.chat.markdown.fence', key: 'rabi-computer', id: 'dsh-rabiroute-agent/computer-handoff', locale: handoffLocale,
  }, ComputerHandoffFence))
}
