import { app } from 'electron'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { migrateDatabase } from './migrate'

let database: DatabaseSync | undefined

export function initializeDatabase(): DatabaseSync {
  if (database) return database
  // Keep application data separate from Chromium's storage directories.
  const directory = join(app.getPath('userData'), 'database')
  mkdirSync(directory, { recursive: true })
  const connection = new DatabaseSync(join(directory, 'nexspace.sqlite'))
  try {
    connection.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;')
    migrateDatabase(connection)
    database = connection
    return connection
  } catch (error) {
    connection.close()
    throw error
  }
}

export function getDatabase(): DatabaseSync {
  if (!database) throw new Error('Database has not been initialized.')
  return database
}

export function closeDatabase(): void {
  database?.close()
  database = undefined
}
