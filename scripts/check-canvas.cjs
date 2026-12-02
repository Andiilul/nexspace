const assert = require('node:assert/strict')
const { DatabaseSync } = require('node:sqlite')
const { migrateDatabase } = require('./database-test-helpers.cjs')
const { loadTs, createTestQueryDatabase } = require('./query-test-helpers.cjs')

async function main() {
  const db = new DatabaseSync(':memory:')
  let query
  try {
    db.exec('PRAGMA foreign_keys=ON')
    migrateDatabase(db)
    loadTs('src/main/db/seed.ts', {}, ['seedDatabase']).seedDatabase(db)
    query = createTestQueryDatabase(db)
    const { validateCanvasDocument } = loadTs('src/shared/types/canvas.ts', {}, ['validateCanvasDocument'])
    const { saveCanvas } = loadTs('src/main/services/canvas.service.ts', { getQueryDatabase: () => query, validateCanvasDocument }, ['saveCanvas'])
    const original = db.prepare('SELECT * FROM ProjectCanvas').get()
    const input = {
      canvasID: original.canvasID, projectID: original.projectID, name: 'Edited canvas', schemaVersion: 1,
      nodes: JSON.parse(original.nodes), edges: JSON.parse(original.edges), viewport: { x: 20, y: -30, zoom: 1.25 },
    }
    input.nodes[0].x = 400
    input.nodes[0].color = '#BEA0F3'
    const saved = await saveCanvas(input)
    assert.equal(saved.createdAt, original.createdAt)
    assert.equal(JSON.parse(saved.nodes)[0].x, 400)
    assert.equal(JSON.parse(saved.nodes)[0].color, '#BEA0F3')
    assert.deepEqual(JSON.parse(saved.viewport), input.viewport)
    assert.equal(saved.name, 'Edited canvas')
    await assert.rejects(saveCanvas({ ...input, projectID: 'seed-personal-website' }), /bukan milik/)
    await assert.rejects(saveCanvas({ ...input, canvasID: 'foreign-task', projectID: 'seed-personal-website' }), /project yang sama/)
    const before = db.prepare('SELECT * FROM ProjectCanvas WHERE canvasID=?').get(input.canvasID)
    for (const invalid of [
      { ...input, schemaVersion: 2 },
      { ...input, nodes: [...input.nodes, input.nodes[0]] },
      { ...input, edges: [{ ...input.edges[0], targetNodeID: 'missing' }] },
      { ...input, nodes: [{ ...input.nodes[0], content: 'not JSON' }] },
      { ...input, viewport: { x: 0, y: 0, zoom: -1 } },
    ]) await assert.rejects(saveCanvas(invalid))
    assert.deepEqual(db.prepare('SELECT * FROM ProjectCanvas WHERE canvasID=?').get(input.canvasID), before)
    await saveCanvas({ canvasID: 'new', projectID: 'seed-personal-website', name: 'New canvas', nodes: [], edges: [], viewport: { x: 0, y: 0, zoom: 1 }, schemaVersion: 1 })
    assert.equal(db.prepare('SELECT name FROM ProjectCanvas WHERE canvasID=?').get('new').name, 'New canvas')
    await saveCanvas({ ...input, nodes: [], edges: [] })
    assert.equal(db.prepare('SELECT count(*) AS n FROM ProjectTask').get().n, 6)
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), [])
    console.log('Kysely canvas checks passed: returning, persistence, colors, viewport, references, isolation, and task preservation.')
  } finally { await query?.destroy(); db.close() }
}
main().catch((error) => { console.error(error); process.exitCode = 1 })
