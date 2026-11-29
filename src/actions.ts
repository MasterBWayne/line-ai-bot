import { useLiveQuery } from 'dexie-react-hooks'
import { db, getSetting, type Belief, type CheckIn, type Evidence, type Plan, type Rating } from './db'
import { displayText, latestScore, statusFor, todayStr, type Status } from './logic'

export interface BeliefView extends Belief {
  ratings: Rating[]
  score: number | null
  status: Status
  shown: { text: string; isBridge: boolean }
}

export function toView(b: Belief, ratings: Rating[], today = todayStr()): BeliefView {
  const mine = ratings.filter((r) => r.beliefId === b.id).sort((a, z) => (a.date === z.date ? a.at - z.at : a.date < z.date ? -1 : 1))
  const status = statusFor(mine, today)
  return { ...b, ratings: mine, score: latestScore(mine), status, shown: displayText(b, status) }
}

export function useBeliefViews(includeArchived = false): BeliefView[] | undefined {
  return useLiveQuery(async () => {
    const [beliefs, ratings] = await Promise.all([db.beliefs.toArray(), db.ratings.toArray()])
    const today = todayStr()
    return beliefs.filter((b) => includeArchived || !b.archived).map((b) => toView(b, ratings, today))
  }, [includeArchived])
}

export function useSettings() {
  return useLiveQuery(async () => ({ name: await getSetting(db, 'name'), appName: await getSetting(db, 'appName') }), [])
}

export async function rate(beliefId: number, score: number) {
  await db.ratings.add({ beliefId, score, date: todayStr(), at: Date.now() } as Rating)
}

export async function addEvidence(beliefId: number, text: string, date = todayStr()) {
  const t = text.trim()
  if (!t) return
  await db.evidence.add({ beliefId, text: t, date, at: Date.now() } as Evidence)
}

export async function addPlan(p: Omit<Plan, 'id'>) {
  return (await db.plans.add(p as Plan)) as number
}

export async function addCheckIn(c: Omit<CheckIn, 'id' | 'at' | 'date'> & { date?: string }) {
  await db.checkins.add({ date: todayStr(), at: Date.now(), ...c } as CheckIn)
}

export async function saveBelief(b: Partial<Belief> & { text: string; theme: Belief['theme'] }) {
  const { id, ...fields } = b
  if (id) {
    await db.beliefs.update(id, fields)
    return id
  }
  return (await db.beliefs.add({
    core: false,
    bridgeSteps: [],
    bridgeIndex: 0,
    archived: false,
    createdAt: Date.now(),
    ...fields,
  } as Belief)) as number
}
