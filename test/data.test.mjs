import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const fixture = new URL('../data/yard.json', import.meta.url)

test('合成记录保留工位所需的设备与关联事实', async () => {
    const d = JSON.parse(await readFile(fixture, 'utf8'))
    const read = d.observations.filter(o => o.epc === 'E42')
    assert.equal(new Set(read.map(o => o.antenna)).size, 2)
    assert(read[0].rssi > read[1].rssi)
    assert.deepEqual(read[0], read[2])
    assert(d.positionEvents.at(-1).at < read[1].tick)
    assert(d.observations.some(o => o.boot === 'B5' && o.round === 0))
    assert(d.contents.some(c => c.child === d.separations[0].child))
    assert(d.separations[0].tick >= d.windows[1].open[0])
    const [batch,retransmission,later] = d.networkBatches
    assert.equal(batch.batch, retransmission.batch)
    assert.deepEqual(batch.items,retransmission.items)
    assert.equal(batch.reader, later.reader)
    assert.notEqual(batch.boot,later.boot)
    assert(d.moveEvents[0].at < batch.items[0].tick)
    assert(d.spectrumProfiles[0].maxPowerDbm[0] > d.spectrumProfiles[1].maxPowerDbm[0])
})
