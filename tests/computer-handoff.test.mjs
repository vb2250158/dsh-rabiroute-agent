import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import test from 'node:test'
import { COMPUTER_HANDOFF_PATH, createComputerHandoffHandler } from '../lib/computer-handoff.js'

test('DSH resolves the card on its own origin and builds the link from configuration', async t => {
  let reads = 0
  const server = createServer(createComputerHandoffHandler({ webGuiOrigin: 'https://rabi.example.invalid' }, {
    resolveManagerBase: async () => 'http://127.0.0.1:12345',
    managerRequest: async (config, path, init) => {
      reads++
      assert.equal(config.managerBaseUrl, 'http://127.0.0.1:12345')
      assert.equal(path, '/api/computers/fixture%20PC/handoff?ownerDeviceId=fixture-owner')
      assert.equal(init.method, 'GET')
      return { ok: true, body: JSON.stringify({ data: {
        kind: 'rabi.computer-handoff.v1', instanceId: 'fixture PC', ownerDeviceId: 'fixture-owner',
        name: 'Fixture PC', status: 'online', webPath: '/#/device-link?view=remote&instanceId=fixture+PC&deviceId=fixture-owner'
      } }) }
    },
  }))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port + COMPUTER_HANDOFF_PATH
  const response = await fetch(url + '?instanceId=fixture+PC&ownerDeviceId=fixture-owner')
  assert.equal(response.status, 200)
  assert.equal((await response.json()).card.url, 'https://rabi.example.invalid/#/device-link?view=remote&instanceId=fixture+PC&deviceId=fixture-owner')
  assert.equal((await fetch(url + '?instanceId=fixture&url=https://example.invalid')).status, 400)
  assert.equal((await fetch(url, { method: 'POST' })).status, 405)
  assert.equal(reads, 1)
})
