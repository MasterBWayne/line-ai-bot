import Dexie, { type EntityTable } from 'dexie'
import seed from '../data/beliefs.json'
import {
  BACKUP_APP,
  BACKUP_VERSION,
  TABLES,
  todayStr,
  validateBackup,
  type Backup,
  type DayTag,
  type Outcome,
  type Theme,
} from './logic'

export interface Belief {
  id: number
  text: string
  replaces?: string
  theme: Theme
  core: boolean
  parentId?: number
  action?: string
  bridgeSteps: string[]
  bridgeIndex: number
  archived: boolean
  createdAt: number
}

export interface Rating {
  id: number
  beliefId: number
  date: string
  score: number
  at: number
}

export interface Plan {
  id: number
  beliefId: number
  date: string
  ifText: string
  thenText: string
  outcome?: Outcome
}

export interface Evidence {
  id: number
  beliefId: number
  date: string
  text: string
  at: number
}

export type CheckInKind = 'morning' | 'night' | 'debrief'

export interface CheckIn {
  id: number
  date: string
  kind: CheckInKind
  at: number
  beliefIds: number[]
  tags?: DayTag[]
  obstacle?: string
  mood?: 'good' | 'okay' | 'hard'
  compassion?: string
  notes?: Record<string, string>
}

export interface Setting {
  key: string
  value: string
}

export class AffirmDB extends Dexie {
  beliefs!: EntityTable<Belief, 'id'>
  ratings!: EntityTable<Rating, 'id'>
  plans!: EntityTable<Plan, 'id'>
  evidence!: EntityTable<Evidence, 'id'>
  checkins!: EntityTable<CheckIn, 'id'>
  settings!: EntityTable<Setting, 'key'>

  constructor(name = 'affirm') {
    super(name)
    this.version(1).stores({
      beliefs: '++id, theme, archived',
      ratings: '++id, beliefId, date',
      plans: '++id, beliefId, date',
      evidence: '++id, beliefId, date',
      checkins: '++id, date, kind',
      settings: 'key',
    })
  }
}

export const db = new AffirmDB()

// ---------- Settings ----------

export const DEFAULT_SETTINGS = { name: '', appName: 'Affirm' }
export type SettingKey = keyof typeof DEFAULT_SETTINGS | 'seeded'

export async function getSetting(database: AffirmDB, key: SettingKey): Promise<string> {
  const row = await database.settings.get(key)
  return row?.value ?? (DEFAULT_SETTINGS as Record<string, string>)[key] ?? ''
}

export async function setSetting(database: AffirmDB, key: SettingKey, value: string) {
  await database.settings.put({ key, value })
}

// ---------- First-launch seed ----------

interface SeedBelief {
  text: string
  replaces?: string
  believability: number | null
  theme: string
  action?: string
}

/** Loads my starting beliefs from data/beliefs.json the first time the app opens. */
export async function seedIfEmpty(database: AffirmDB, today = todayStr()) {
  await database.transaction('rw', database.beliefs, database.ratings, database.settings, async () => {
    if (await database.settings.get('seeded')) return
    if ((await database.beliefs.count()) > 0) {
      await setSetting(database, 'seeded', '1')
      return
    }
    const now = Date.now()
    const coreIds: Partial<Record<Theme, number>> = {}
    const add = async (b: SeedBelief, core: boolean, i: number) => {
      const theme = b.theme as Theme
      const id = (await database.beliefs.add({
        text: b.text,
        replaces: b.replaces,
        theme,
        core,
        parentId: core ? undefined : coreIds[theme],
        action: b.action,
        bridgeSteps: [],
        bridgeIndex: 0,
        archived: false,
        createdAt: now + i,
      })) as number
      if (core) coreIds[theme] = id
      if (b.believability !== null && b.believability !== undefined) {
        await database.ratings.add({ beliefId: id, date: today, score: b.believability, at: now + i } as Rating)
      }
    }
    let i = 0
    for (const b of seed.core_beliefs as SeedBelief[]) await add(b, true, i++)
    for (const b of seed.affirmations as SeedBelief[]) await add(b, false, i++)
    await setSetting(database, 'seeded', '1')
  })
}

// ---------- Backup ----------

export async function exportBackup(database: AffirmDB): Promise<Backup> {
  const tables = {} as Backup['tables']
  for (const t of TABLES) tables[t] = await database.table(t).toArray()
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), tables }
}

/** Replaces everything with the backup's contents. Throws with a readable message if the file is bad. */
export async function importBackup(database: AffirmDB, data: unknown) {
  const error = validateBackup(data)
  if (error) throw new Error(error)
  const backup = data as Backup
  await database.transaction('rw', TABLES.map((t) => database.table(t)), async () => {
    for (const t of TABLES) {
      await database.table(t).clear()
      await database.table(t).bulkAdd(backup.tables[t])
    }
  })
}

export async function eraseAll(database: AffirmDB) {
  await database.transaction('rw', TABLES.map((t) => database.table(t)), async () => {
    for (const t of TABLES) await database.table(t).clear()
  })
}
