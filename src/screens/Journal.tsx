import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Empty, PageTitle, TextInput } from '../components/ui'
import { db } from '../db'
import { formatPlan } from '../logic'

interface Entry {
  key: string
  date: string
  at: number
  kind: string
  text: string
  beliefId?: number
}

export default function Journal({ onOpenBelief }: { onOpenBelief: (id: number) => void }) {
  const [q, setQ] = useState('')
  const data = useLiveQuery(async () => {
    const [evidence, checkins, plans, beliefs] = await Promise.all([
      db.evidence.toArray(),
      db.checkins.toArray(),
      db.plans.toArray(),
      db.beliefs.toArray(),
    ])
    const names = new Map(beliefs.map((b) => [b.id, b.text]))
    const entries: Entry[] = []
    for (const e of evidence) entries.push({ key: `e${e.id}`, date: e.date, at: e.at, kind: 'Evidence', text: e.text, beliefId: e.beliefId })
    for (const p of plans)
      entries.push({
        key: `p${p.id}`,
        date: p.date,
        at: 0,
        kind: p.outcome === 'yes' ? 'Promise kept' : p.outcome === 'partly' ? 'Promise partly kept' : p.outcome === 'no' ? 'Plan (not today)' : 'Plan',
        text: formatPlan(p.ifText, p.thenText),
        beliefId: p.beliefId,
      })
    for (const c of checkins) {
      if (c.obstacle) entries.push({ key: `o${c.id}`, date: c.date, at: c.at, kind: 'Obstacle', text: c.obstacle })
      if (c.compassion) entries.push({ key: `c${c.id}`, date: c.date, at: c.at, kind: 'Kindness note', text: c.compassion })
      if (c.kind === 'debrief' && c.notes)
        entries.push({
          key: `d${c.id}`,
          date: c.date,
          at: c.at,
          kind: 'Rejection debrief',
          text: Object.entries(c.notes)
            .filter(([, v]) => v.trim())
            .map(([k, v]) => `${k} ${v}`)
            .join('\n'),
        })
    }
    entries.sort((a, b) => (a.date === b.date ? b.at - a.at : a.date < b.date ? 1 : -1))
    return { entries, names }
  }, [])

  if (!data) return null
  const query = q.trim().toLowerCase()
  const shown = query
    ? data.entries.filter((e) => e.text.toLowerCase().includes(query) || (e.beliefId && data.names.get(e.beliefId)?.toLowerCase().includes(query)))
    : data.entries

  let lastDate = ''
  return (
    <div className="space-y-4">
      <PageTitle title="Journal" subtitle="Your evidence, plans, obstacles and kindness notes." />
      <TextInput type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search journal" />
      {shown.length === 0 && <Empty>{query ? 'Nothing matches.' : 'Your night check-ins and evidence will show up here.'}</Empty>}
      <div className="space-y-2">
        {shown.map((e) => {
          const header = e.date !== lastDate ? e.date : null
          lastDate = e.date
          return (
            <div key={e.key}>
              {header && <h2 className="mt-4 mb-2 text-sm font-semibold text-muted">{formatDate(header)}</h2>}
              <div className="rounded-2xl border border-line bg-paper p-3">
                <p className="text-xs font-semibold tracking-wide text-pine uppercase">{e.kind}</p>
                <p className="mt-1 whitespace-pre-line text-[15px]">{e.text}</p>
                {e.beliefId && data.names.get(e.beliefId) && (
                  <button type="button" onClick={() => onOpenBelief(e.beliefId!)} className="mt-1 text-left text-sm text-muted underline decoration-line underline-offset-2">
                    {data.names.get(e.beliefId)}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function formatDate(d: string) {
  const [y, m, day] = d.split('-').map(Number)
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
}
