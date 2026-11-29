import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { AffirmDB, eraseAll, exportBackup, importBackup, seedIfEmpty } from './db'
import seed from '../data/beliefs.json'

describe('database', () => {
  it('seeds my beliefs once, with ratings and the belief tree', async () => {
    const db = new AffirmDB('test-seed')
    await seedIfEmpty(db, '2026-12-01')
    await seedIfEmpty(db, '2026-12-01')
    const beliefs = await db.beliefs.toArray()
    expect(beliefs).toHaveLength(seed.core_beliefs.length + seed.affirmations.length)
    const rated = [...seed.core_beliefs, ...seed.affirmations].filter((b) => b.believability !== null)
    expect(await db.ratings.count()).toBe(rated.length)
    const enough = beliefs.find((b) => b.text.startsWith("I'm already enough"))!
    expect(enough.core).toBe(true)
    const rejection = beliefs.find((b) => b.text.startsWith('Rejection'))!
    expect(rejection.parentId).toBe(enough.id)
  })

  it('round-trips a backup', async () => {
    const db = new AffirmDB('test-backup')
    await seedIfEmpty(db, '2026-12-01')
    await db.evidence.add({ beliefId: 1, date: '2026-12-01', text: 'She offered to pay and I let her.', at: 1 } as never)
    const backup = JSON.parse(JSON.stringify(await exportBackup(db)))
    await eraseAll(db)
    expect(await db.beliefs.count()).toBe(0)
    await importBackup(db, backup)
    expect(await db.beliefs.count()).toBe(backup.tables.beliefs.length)
    expect((await db.evidence.toArray())[0].text).toMatch(/let her/)
    expect((await db.settings.get('seeded'))?.value).toBe('1')
  })

  it('refuses a bad backup without touching my data', async () => {
    const db = new AffirmDB('test-bad')
    await seedIfEmpty(db, '2026-12-01')
    await expect(importBackup(db, { app: 'nope' })).rejects.toThrow(/not an Affirm/)
    expect(await db.beliefs.count()).toBeGreaterThan(0)
  })
})
