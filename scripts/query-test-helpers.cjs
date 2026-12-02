const fs = require('node:fs')
const path = require('node:path')
const { stripTypeScriptTypes } = require('node:module')

function loadTs(file, dependencies, names) {
  const source = stripTypeScriptTypes(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'))
    .replace(/^import[\s\S]*?from ['"][^'"]+['"];?\s*$/gm, '')
    .replace(/export /g, '')
  return new Function(...Object.keys(dependencies), `${source}\nreturn { ${names.join(',')} };`)(...Object.values(dependencies))
}

function createTestQueryDatabase(connection) {
  const { Kysely, SqliteDialect } = require('kysely')
  return loadTs('src/main/db/query.ts', { Kysely, SqliteDialect }, ['createQueryDatabase']).createQueryDatabase(connection)
}

module.exports = { loadTs, createTestQueryDatabase }
