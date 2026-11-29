import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { addEvidence, rate, saveBelief, useBeliefViews, type BeliefView } from '../actions'
import {
  Button,
  Card,
  Empty,
  Label,
  PageTitle,
  ScoreBadge,
  ScoreChart,
  ScoreSlider,
  Sparkline,
  StatusBadge,
  TextArea,
  TextInput,
  formatScore,
} from '../components/ui'
import { db } from '../db'
import { THEMES, THEME_LABELS, daysToGraduate, defaultBridgeSteps, formatPlan, type Theme } from '../logic'

export default function Beliefs({ openId, onOpen }: { openId: number | null; onOpen: (id: number | null) => void }) {
  const [showArchived, setShowArchived] = useState(false)
  const [adding, setAdding] = useState(false)
  const beliefs = useBeliefViews(true)
  if (!beliefs) return null

  if (openId !== null) {
    const b = beliefs.find((x) => x.id === openId)
    if (b) return <BeliefDetail belief={b} onBack={() => onOpen(null)} />
  }
  if (adding) return <BeliefForm onDone={(id) => { setAdding(false); if (id) onOpen(id) }} />

  const visible = beliefs.filter((b) => b.archived === showArchived)
  const archivedCount = beliefs.filter((b) => b.archived).length

  return (
    <div className="space-y-5">
      <PageTitle title="Beliefs" subtitle="Grouped by theme. Root beliefs come first in each group." />
      <Button className="w-full" onClick={() => setAdding(true)}>
        + Add a belief
      </Button>
      {visible.length === 0 && <Empty>{showArchived ? 'Nothing archived.' : 'No beliefs yet.'}</Empty>}
      {THEMES.map((theme) => {
        const group = visible
          .filter((b) => b.theme === theme)
          .sort((a, z) => Number(z.core) - Number(a.core) || (a.score ?? 5) - (z.score ?? 5))
        if (!group.length) return null
        return (
          <section key={theme}>
            <h2 className="mb-2 text-sm font-semibold tracking-wide text-muted uppercase">{THEME_LABELS[theme]}</h2>
            <div className="space-y-2">
              {group.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onOpen(b.id)}
                  className={`flex items-center gap-3 rounded-2xl border bg-paper p-3 text-left ${b.core ? 'border-pine/40' : 'border-line'} ${b.parentId ? 'ml-3 w-[calc(100%-0.75rem)]' : 'w-full'}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] leading-snug">{b.text}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      {b.core && <span className="text-xs font-semibold text-pine">Root</span>}
                      <StatusBadge status={b.status} />
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <ScoreBadge score={b.score} />
                    <Sparkline scores={b.ratings.map((r) => r.score)} width={64} height={22} />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )
      })}
      {(archivedCount > 0 || showArchived) && (
        <Button kind="ghost" className="w-full" onClick={() => setShowArchived(!showArchived)}>
          {showArchived ? 'Back to my beliefs' : `Show archived (${archivedCount})`}
        </Button>
      )}
    </div>
  )
}

function BeliefDetail({ belief: b, onBack }: { belief: BeliefView; onBack: () => void }) {
  const [score, setScore] = useState(b.score ?? 5)
  const [ratedMsg, setRatedMsg] = useState('')
  const [editing, setEditing] = useState(false)
  const [evidenceText, setEvidenceText] = useState('')
  const extra = useLiveQuery(async () => {
    const [evidence, plans, parent] = await Promise.all([
      db.evidence.where('beliefId').equals(b.id).reverse().sortBy('at'),
      db.plans.where('beliefId').equals(b.id).reverse().sortBy('date'),
      b.parentId ? db.beliefs.get(b.parentId) : Promise.resolve(undefined),
    ])
    return { evidence, plans, parent }
  }, [b.id, b.parentId])
  const toGraduate = daysToGraduate(b.ratings)

  if (editing) return <BeliefForm belief={b} onDone={() => setEditing(false)} />

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="min-h-11 text-[15px] font-medium text-pine">
        ‹ Beliefs
      </button>

      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          {b.core && <span className="text-xs font-semibold text-pine uppercase">Root belief</span>}
          <span className="text-xs font-semibold text-muted uppercase">{THEME_LABELS[b.theme]}</span>
          <StatusBadge status={b.status} />
        </div>
        <h1 className="font-serif text-[26px] leading-tight font-semibold">{b.text}</h1>
        {b.replaces && <p className="mt-2 text-[15px] text-muted">Replaces: “{b.replaces}”</p>}
        {extra?.parent && <p className="mt-1 text-sm text-muted">Grows from: “{extra.parent.text}”</p>}
        {b.status === 'active' && toGraduate !== null && toGraduate > 0 && (
          <p className="mt-2 text-sm font-medium text-pine">8+ and holding. {toGraduate} days until it graduates.</p>
        )}
      </div>

      <Card>
        <ScoreSlider value={score} onChange={(v) => { setScore(v); setRatedMsg('') }} />
        <Button
          className="mt-3 w-full"
          onClick={async () => {
            await rate(b.id, score)
            setRatedMsg(`Saved ${formatScore(score)} for today.`)
          }}
        >
          Save rating
        </Button>
        {ratedMsg && <p className="mt-2 text-center text-sm text-pine">{ratedMsg}</p>}
        <div className="mt-4">
          <ScoreChart ratings={b.ratings} />
        </div>
      </Card>

      <BridgeEditor belief={b} />

      <Card>
        <h2 className="mb-1 text-lg font-semibold">Evidence</h2>
        <p className="mb-3 text-sm text-muted">Moments this was true. On low days, read these.</p>
        <TextArea value={evidenceText} onChange={(e) => setEvidenceText(e.target.value)} placeholder="What happened?" rows={2} />
        <Button
          kind="secondary"
          className="mt-2 w-full"
          disabled={!evidenceText.trim()}
          onClick={async () => {
            await addEvidence(b.id, evidenceText)
            setEvidenceText('')
          }}
        >
          Add evidence
        </Button>
        <ul className="mt-3 space-y-2">
          {extra?.evidence.map((e) => (
            <li key={e.id} className="rounded-xl bg-cream px-3 py-2 text-[15px]">
              <span className="block text-xs text-muted">{e.date}</span>
              {e.text}
            </li>
          ))}
        </ul>
      </Card>

      {(b.action || (extra?.plans.length ?? 0) > 0) && (
        <Card>
          <h2 className="mb-2 text-lg font-semibold">Backing it up</h2>
          {b.action && (
            <p className="mb-3 text-[15px]">
              <b>Suggested action:</b> {b.action}
            </p>
          )}
          <ul className="space-y-2">
            {extra?.plans.map((p) => (
              <li key={p.id} className="text-[15px]">
                <span className="text-xs text-muted">
                  {p.date} · {p.outcome ?? 'no answer'}
                </span>
                <br />
                {formatPlan(p.ifText, p.thenText)}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="flex gap-2">
        <Button kind="secondary" className="flex-1" onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button kind={b.archived ? 'secondary' : 'danger'} className="flex-1" onClick={() => db.beliefs.update(b.id, { archived: !b.archived })}>
          {b.archived ? 'Unarchive' : 'Archive'}
        </Button>
      </div>
    </div>
  )
}

function BridgeEditor({ belief: b }: { belief: BeliefView }) {
  const usingDefaults = b.bridgeSteps.length === 0
  const steps = usingDefaults ? defaultBridgeSteps(b.text) : b.bridgeSteps
  const [draft, setDraft] = useState<string[] | null>(null)
  const current = Math.min(b.bridgeIndex, steps.length - 1)

  if (draft)
    return (
      <Card>
        <h2 className="mb-3 text-lg font-semibold">Edit bridge steps</h2>
        <div className="space-y-2">
          {draft.map((s, i) => (
            <TextArea key={i} rows={2} value={s} onChange={(e) => setDraft(draft.map((x, j) => (j === i ? e.target.value : x)))} />
          ))}
        </div>
        <Button kind="ghost" className="mt-1 w-full" onClick={() => setDraft([...draft, ''])}>
          + Add a step
        </Button>
        <div className="mt-2 flex gap-2">
          <Button kind="secondary" className="flex-1" onClick={() => setDraft(null)}>
            Cancel
          </Button>
          <Button
            className="flex-1"
            onClick={async () => {
              const clean = draft.map((s) => s.trim()).filter(Boolean)
              await db.beliefs.update(b.id, { bridgeSteps: clean, bridgeIndex: Math.min(b.bridgeIndex, Math.max(clean.length - 1, 0)) })
              setDraft(null)
            }}
          >
            Save steps
          </Button>
        </div>
      </Card>
    )

  return (
    <Card className={b.status === 'bridge' ? 'border-clay/40' : ''}>
      <h2 className="mb-1 text-lg font-semibold">Bridge steps</h2>
      <p className="mb-3 text-sm text-muted">
        {b.status === 'bridge'
          ? 'Rated below 4, so your mornings show the current step instead of the full belief. Repeating a belief that feels false can backfire.'
          : 'Used if this belief ever drops below 4.'}
        {usingDefaults && ' These are suggested steps. Edit them to make them yours.'}
      </p>
      <ol className="space-y-2">
        {steps.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => db.beliefs.update(b.id, { bridgeIndex: i })}
              aria-pressed={i === current}
              className={`flex w-full gap-2 rounded-xl border px-3 py-2 text-left text-[15px] ${i === current ? 'border-clay bg-clay-soft' : 'border-line bg-white'}`}
            >
              <span className="font-bold text-muted">{i + 1}.</span>
              <span>{s}</span>
            </button>
          </li>
        ))}
        <li className="flex gap-2 rounded-xl border border-dashed border-line px-3 py-2 text-[15px] text-muted">
          <span className="font-bold">{steps.length + 1}.</span> <span>{b.text}</span>
        </li>
      </ol>
      <div className="mt-3 flex gap-2">
        <Button kind="secondary" className="flex-1" onClick={() => setDraft([...steps])}>
          Edit steps
        </Button>
        {current < steps.length - 1 && (
          <Button kind="secondary" className="flex-1" onClick={() => db.beliefs.update(b.id, { bridgeIndex: current + 1 })}>
            I believe this one → next
          </Button>
        )}
      </div>
    </Card>
  )
}

function BeliefForm({ belief, onDone }: { belief?: BeliefView; onDone: (id?: number) => void }) {
  const [text, setText] = useState(belief?.text ?? '')
  const [replaces, setReplaces] = useState(belief?.replaces ?? '')
  const [theme, setTheme] = useState<Theme>(belief?.theme ?? 'worth')
  const [action, setAction] = useState(belief?.action ?? '')
  const [score, setScore] = useState(5)

  return (
    <div className="space-y-4">
      <PageTitle title={belief ? 'Edit belief' : 'New belief'} subtitle="First person, present tense, as if it's already true." />
      <Card className="space-y-4">
        <div>
          <Label htmlFor="text">The new belief</Label>
          <TextArea id="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="I am safe to be seen, so I can act before I feel ready." />
        </div>
        <div>
          <Label htmlFor="replaces">The limiting belief it replaces (optional)</Label>
          <TextArea id="replaces" rows={2} value={replaces} onChange={(e) => setReplaces(e.target.value)} placeholder="If people really see me, they'll reject me." />
        </div>
        <div>
          <Label htmlFor="theme">Theme</Label>
          <select id="theme" value={theme} onChange={(e) => setTheme(e.target.value as Theme)} className="w-full rounded-xl border border-line bg-white px-3 py-2.5">
            {THEMES.map((t) => (
              <option key={t} value={t}>
                {THEME_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="action">A small action that backs it up (optional)</Label>
          <TextInput id="action" value={action} onChange={(e) => setAction(e.target.value)} placeholder="Say one honest thing I'd normally hold back." />
        </div>
        {!belief && <ScoreSlider value={score} onChange={setScore} />}
      </Card>
      <div className="flex gap-2">
        <Button kind="secondary" className="flex-1" onClick={() => onDone()}>
          Cancel
        </Button>
        <Button
          className="flex-[2]"
          disabled={!text.trim()}
          onClick={async () => {
            const id = await saveBelief({
              id: belief?.id,
              text: text.trim(),
              replaces: replaces.trim() || undefined,
              theme,
              action: action.trim() || undefined,
            })
            if (!belief) await rate(id, score)
            onDone(id)
          }}
        >
          Save
        </Button>
      </div>
    </div>
  )
}
