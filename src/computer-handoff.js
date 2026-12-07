import { cleanBaseUrl, managerRequest, resolveManagerBase } from './connection.js'

export const COMPUTER_HANDOFF_PATH = '/rabiroute/computer-handoff'

export function createComputerHandoffHandler(config, dependencies = {}) {
  const discover = dependencies.resolveManagerBase || resolveManagerBase
  const read = dependencies.managerRequest || managerRequest
  return async (request, response) => {
    const send = (status, body) => {
      if (response.destroyed) return
      response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      response.end(JSON.stringify(body))
    }
    if (request.method !== 'GET') return send(405, { ok: false })
    const query = new URL(request.url || '/', 'http://localhost').searchParams
    const instanceId = query.get('instanceId')
    const ownerDeviceId = query.get('ownerDeviceId')
    const validId = value => typeof value === 'string' && value.trim() === value && value.length > 0
      && value.length <= 256 && !/[\u0000-\u001f\u007f]/u.test(value)
    if (!validId(instanceId) || (ownerDeviceId !== null && !validId(ownerDeviceId))
      || query.size !== (ownerDeviceId === null ? 1 : 2)) return send(400, { ok: false })

    const controller = new AbortController()
    response.once('close', () => { if (!response.writableEnded) controller.abort() })
    try {
      const managerBaseUrl = await discover(config, controller.signal, dependencies)
      const suffix = ownerDeviceId ? '?' + new URLSearchParams({ ownerDeviceId }) : ''
      const path = '/api/computers/' + encodeURIComponent(instanceId) + '/handoff' + suffix
      const receipt = await read({ ...config, managerBaseUrl }, path, { method: 'GET' }, controller.signal, dependencies)
      const card = JSON.parse(receipt.body)?.data
      if (receipt.ok !== true || receipt.uncertain || card?.kind !== 'rabi.computer-handoff.v1'
        || card.instanceId !== instanceId || (card.ownerDeviceId ?? null) !== ownerDeviceId
        || typeof card.webPath !== 'string' || !card.webPath.startsWith('/#/device-link?')) return send(404, { ok: false })
      const browserOrigin = cleanBaseUrl(config.webGuiOrigin) || managerBaseUrl
      return send(200, { ok: true, card: { ...card, url: new URL(card.webPath, browserOrigin).href } })
    } catch {
      return send(503, { ok: false })
    }
  }
}
