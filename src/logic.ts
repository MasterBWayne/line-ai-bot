// Pure rules for the app. No database or UI code here, so it can be unit-tested.

export type Theme = 'worth' | 'receiving' | 'love' | 'social' | 'money' | 'discipline' | 'identity'
export const THEMES: Theme[] = ['worth', 'receiving', 'love', 'social', 'money', 'discipline', 'identity']
export const ROOT_THEMES: Theme[] = ['worth', 'receiving']

export const THEME_LABELS: Record<Theme, string> = {
  worth: 'Worth',
  receiving: 'Receiving',
  love: 'Love & family',
  social: 'Social & sales',
  money: 'Money & work',
  discipline: 'Discipline',
  identity: 'Identity',
}

export type Status = 'unrated' | 'bridge' | 'active' | 'graduated'

export interface RatingLike {
  date: string // yyyy-mm-dd
  score: number
  at: number // timestamp, used to order ratings on the same day
}

/** Below this score, the full statement isn't repeated; the bridge step is shown instead. */
export const BRIDGE_BELOW = 4
/** At or above this score for GRADUATE_DAYS, a belief graduates. */
export const GRADUATE_AT = 8
export const GRADUATE_DAYS = 60

export function todayStr(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return todayStr(new Date(y, m - 1, d + days))
}

export function daysBetween(from: string, to: string): number {
  const [y1, m1, d1] = from.split('-').map(Number)
  const [y2, m2, d2] = to.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000)
}

function sortRatings<T extends RatingLike>(ratings: T[]): T[] {
  return [...ratings].sort((a, b) => (a.date === b.date ? a.at - b.at : a.date < b.date ? -1 : 1))
}

export function latestScore(ratings: RatingLike[]): number | null {
  if (ratings.length === 0) return null
  const sorted = sortRatings(ratings)
  return sorted[sorted.length - 1].score
}

/**
 * The date the current unbroken run of ratings at GRADUATE_AT or higher began,
 * or null if the latest rating is below GRADUATE_AT.
 */
export function highRunStart(ratings: RatingLike[]): string | null {
  const sorted = sortRatings(ratings)
  let start: string | null = null
  for (const r of sorted) {
    if (r.score >= GRADUATE_AT) {
      if (start === null) start = r.date
    } else {
      start = null
    }
  }
  return start
}

export function statusFor(ratings: RatingLike[], today: string = todayStr()): Status {
  const latest = latestScore(ratings)
  if (latest === null) return 'unrated'
  if (latest < BRIDGE_BELOW) return 'bridge'
  const start = highRunStart(ratings)
  if (start !== null && daysBetween(start, today) >= GRADUATE_DAYS) return 'graduated'
  return 'active'
}

/** Days left until graduation, or null if the belief isn't on a high run. */
export function daysToGraduate(ratings: RatingLike[], today: string = todayStr()): number | null {
  const start = highRunStart(ratings)
  if (start === null) return null
  return Math.max(0, GRADUATE_DAYS - daysBetween(start, today))
}

// ---------- Bridge steps ----------

function asClause(statement: string): string {
  let s = statement.trim().replace(/^["“”']+|["“”']+$/g, '').trim()
  s = s.replace(/[.!]+$/, '')
  // Keep "I", "I'm", "I've" capitalised; lower-case anything else.
  if (/^I(\s|'|’)/.test(s)) return s
  return s.charAt(0).toLowerCase() + s.slice(1)
}

/** Default bridge steps used until the AI builder (phase 2) or I write my own. */
export function defaultBridgeSteps(statement: string): string[] {
  const c = asClause(statement)
  return [
    `I'm willing to consider that ${c}.`,
    `I'm learning that ${c}.`,
    `More and more, ${c}.`,
  ]
}

/** What to show for a belief: the bridge step when it's rated low, otherwise the full statement. */
export function displayText(
  b: { text: string; bridgeSteps: string[]; bridgeIndex: number },
  status: Status,
): { text: string; isBridge: boolean } {
  if (status !== 'bridge') return { text: b.text, isBridge: false }
  const steps = b.bridgeSteps.length ? b.bridgeSteps : defaultBridgeSteps(b.text)
  const i = Math.min(Math.max(b.bridgeIndex, 0), steps.length - 1)
  return { text: steps[i], isBridge: true }
}

// ---------- Morning pick ----------

export type DayTag = 'date' | 'sales' | 'social' | 'hard'
export const DAY_TAGS: { id: DayTag; label: string; themes: Theme[] }[] = [
  { id: 'date', label: 'A date', themes: ['love', 'receiving'] },
  { id: 'sales', label: 'Sales call', themes: ['social', 'money'] },
  { id: 'social', label: 'Meeting people', themes: ['social'] },
  { id: 'hard', label: 'A hard task', themes: ['discipline', 'identity'] },
]

export interface Candidate {
  id: number
  theme: Theme
  status: Status
  score: number | null
}

const UNRATED_SORT_SCORE = 5

/**
 * Up to `max` beliefs for this morning:
 * 1. beliefs matching today's tags, 2. not shown yesterday, 3. lowest score first,
 * and at least one from the root themes (worth / receiving) when possible.
 * Graduated beliefs are left out.
 */
export function pickMorning(
  candidates: Candidate[],
  opts: { tags?: DayTag[]; yesterdayIds?: number[]; max?: number } = {},
): number[] {
  const max = opts.max ?? 5
  const tagThemes = new Set(
    (opts.tags ?? []).flatMap((t) => DAY_TAGS.find((d) => d.id === t)?.themes ?? []),
  )
  const yesterday = new Set(opts.yesterdayIds ?? [])
  const pool = candidates.filter((c) => c.status !== 'graduated')
  const key = (c: Candidate) => [
    tagThemes.has(c.theme) ? 0 : 1,
    yesterday.has(c.id) ? 1 : 0,
    c.score ?? UNRATED_SORT_SCORE,
    c.id,
  ]
  const sorted = [...pool].sort((a, b) => {
    const ka = key(a)
    const kb = key(b)
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] - kb[i]
    return 0
  })
  const picks = sorted.slice(0, max)
  const hasRoot = picks.some((c) => ROOT_THEMES.includes(c.theme))
  if (!hasRoot && picks.length > 0) {
    const root = sorted.find((c) => ROOT_THEMES.includes(c.theme) && !picks.includes(c))
    if (root) picks[picks.length - 1] = root
  }
  return picks.map((c) => c.id)
}

// ---------- Streaks and promises ----------

/** How many of the last `window` days (including today) I checked in at least once. Never "resets". */
export function daysShownUp(checkInDates: string[], today: string, window: number): number {
  const from = addDays(today, -(window - 1))
  return new Set(checkInDates.filter((d) => d >= from && d <= today)).size
}

export type Outcome = 'yes' | 'partly' | 'no'

/** Promises kept in the last 7 days. "Partly" counts as half. */
export function promisesKept(plans: { date: string; outcome?: Outcome }[], today: string): number {
  const from = addDays(today, -6)
  return plans
    .filter((p) => p.date >= from && p.date <= today)
    .reduce((n, p) => n + (p.outcome === 'yes' ? 1 : p.outcome === 'partly' ? 0.5 : 0), 0)
}

// ---------- SOS self-talk ----------

/** Address myself by name if I've set one ("Alex, you can..."), otherwise just "You can...". */
export function addressed(name: string, sentence: string): string {
  const n = name.trim()
  if (!n) return sentence.charAt(0).toUpperCase() + sentence.slice(1)
  return `${n}, ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`
}

// ---------- Backup ----------

export const BACKUP_APP = 'affirm'
export const BACKUP_VERSION = 1
export const TABLES = ['beliefs', 'ratings', 'plans', 'evidence', 'checkins', 'settings'] as const
export type TableName = (typeof TABLES)[number]

export interface Backup {
  app: typeof BACKUP_APP
  version: number
  exportedAt: string
  tables: Record<TableName, unknown[]>
}

/** Checks a parsed backup file. Returns an error message, or null if it's fine to import. */
export function validateBackup(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) return 'This file is not a backup.'
  const d = data as Partial<Backup>
  if (d.app !== BACKUP_APP) return 'This file is not an Affirm backup.'
  if (typeof d.version !== 'number' || d.version > BACKUP_VERSION)
    return 'This backup is from a newer version of the app.'
  if (typeof d.tables !== 'object' || d.tables === null) return 'This backup has no data.'
  for (const t of TABLES) {
    const rows = (d.tables as Record<string, unknown>)[t]
    if (!Array.isArray(rows)) return `This backup is missing "${t}".`
  }
  if (!(d.tables as Record<string, unknown[]>).beliefs.every((b) => typeof (b as { text?: unknown }).text === 'string'))
    return 'Some beliefs in this backup are damaged.'
  return null
}

// ---------- If-then plans ----------

/** "If I unlock my phone, then I'll do my ONE thing first." */
export function formatPlan(ifText: string, thenText: string): string {
  const clean = (s: string) => s.trim().replace(/[.!,;\s]+$/, '')
  const cond = clean(ifText).replace(/^if\s+/i, '')
  let act = clean(thenText).replace(/^then\s+/i, '')
  if (!/^I(\s|'|’)/.test(act)) act = `I'll ${act.charAt(0).toLowerCase()}${act.slice(1)}`
  return `If ${cond}, then ${act}.`
}
