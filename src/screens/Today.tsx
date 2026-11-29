import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { addCheckIn, addEvidence, addPlan, rate, useBeliefViews, useSettings, type BeliefView } from '../actions'
import { Button, Card, Chip, Label, PageTitle, PictureTimer, ScoreSlider, StatusBadge, TextArea, TextInput } from '../components/ui'
import { db, type CheckIn, type Plan } from '../db'
import {
  DAY_TAGS,
  addDays,
  daysShownUp,
  formatPlan,
  pickMorning,
  promisesKept,
  todayStr,
  type DayTag,
  type Outcome,
  type Theme,
} from '../logic'

const IF_SUGGESTION: Record<Theme, string> = {
  worth: 'I notice harsh self-talk',
  receiving: 'someone offers me help or a gift',
  love: "I'm on a date or texting her",
  social: "I'm about to start a conversation",
  money: 'I sit down to work',
  discipline: 'I unlock my phone in the morning',
  identity: "I catch myself waiting until I feel ready",
}

const THEN_SUGGESTION: Record<Theme, string> = {
  worth: 'I say "I am enough right now, and I\'m still growing" and take the smallest next step',
  receiving: 'I say thank you and let it in, without paying it back',
  love: 'I ask one curious question and stay present',
  social: 'I listen fully before I talk',
  money: 'I do 25 focused minutes on what brings in money',
  discipline: 'I do my ONE planned thing first',
  identity: 'I take one small step before I feel ready',
}

function greeting(name: string) {
  const h = new Date().getHours()
  const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
  return name.trim() ? `${part}, ${name.trim()}` : part
}

export default function Today({ onOpenBelief }: { onOpenBelief: (id: number) => void }) {
  const beliefs = useBeliefViews()
  const settings = useSettings()
  const today = todayStr()
  const data = useLiveQuery(async () => {
    const [checkins, plans] = await Promise.all([db.checkins.toArray(), db.plans.toArray()])
    return { checkins, plans }
  }, [])
  const [mode, setMode] = useState<'home' | 'morning' | 'night'>('home')

  if (!beliefs || !data || !settings) return null

  const todays = data.checkins.filter((c) => c.date === today)
  const morning = todays.filter((c) => c.kind === 'morning').at(-1)
  const night = todays.filter((c) => c.kind === 'night').at(-1)
  const yesterdayMorning = data.checkins.filter((c) => c.date === addDays(today, -1) && c.kind === 'morning').at(-1)
  const todaysPlans = data.plans.filter((p) => p.date === today)
  const byId = new Map(beliefs.map((b) => [b.id, b]))

  if (mode === 'morning')
    return <MorningFlow beliefs={beliefs} yesterdayIds={yesterdayMorning?.beliefIds ?? []} onDone={() => setMode('home')} />
  if (mode === 'night')
    return <NightFlow beliefs={beliefs} morning={morning} plans={todaysPlans} onDone={() => setMode('home')} />

  const shown7 = daysShownUp(data.checkins.map((c) => c.date), today, 7)
  const kept = promisesKept(data.plans, today)
  const unrated = beliefs.filter((b) => b.status === 'unrated').length

  return (
    <div className="space-y-4">
      <PageTitle
        title={greeting(settings.name)}
        subtitle={
          <>
            Showed up <b className="text-ink">{shown7} of the last 7 days</b> · <b className="text-ink">{kept}</b>{' '}
            {kept === 1 ? 'promise' : 'promises'} kept this week
          </>
        }
      />

      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Morning</h2>
          {morning && <span className="text-sm font-semibold text-pine">Done ✓</span>}
        </div>
        {!morning ? (
          <>
            <p className="mt-1 mb-3 text-[15px] text-muted">
              3–5 beliefs, picture the steps, name the obstacle, and lock in one if-then plan. About 5 minutes.
            </p>
            <Button className="w-full" onClick={() => setMode('morning')}>
              Start morning
            </Button>
          </>
        ) : (
          <div className="mt-2 space-y-2">
            {morning.beliefIds.map((id) => {
              const b = byId.get(id)
              if (!b) return null
              return (
                <button key={id} type="button" onClick={() => onOpenBelief(id)} className="block w-full rounded-xl bg-cream px-3 py-2 text-left text-[15px]">
                  {b.shown.text}
                </button>
              )
            })}
            {morning.obstacle && (
              <p className="text-sm text-muted">
                <b>Obstacle:</b> {morning.obstacle}
              </p>
            )}
            <Button kind="ghost" className="w-full" onClick={() => setMode('morning')}>
              Do it again
            </Button>
          </div>
        )}
      </Card>

      {todaysPlans.length > 0 && (
        <Card className="border-pine/30 bg-pine-soft">
          <h2 className="mb-1 text-sm font-semibold tracking-wide text-pine uppercase">Today's plan</h2>
          {todaysPlans.map((p) => (
            <p key={p.id} className="font-serif text-lg leading-snug">
              {formatPlan(p.ifText, p.thenText)}
              {p.outcome && <span className="ml-2 font-sans text-sm text-pine">({p.outcome})</span>}
            </p>
          ))}
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Night</h2>
          {night && <span className="text-sm font-semibold text-pine">Done ✓</span>}
        </div>
        <p className="mt-1 mb-3 text-[15px] text-muted">Did the plan happen? What proved a belief true today? Re-rate one or two.</p>
        <Button kind={night ? 'ghost' : 'primary'} className="w-full" onClick={() => setMode('night')}>
          {night ? 'Do it again' : 'Start night check-in'}
        </Button>
      </Card>

      {unrated > 0 && (
        <p className="text-center text-sm text-muted">
          {unrated} {unrated === 1 ? 'belief isn\'t' : 'beliefs aren\'t'} rated yet. They'll come up in your mornings so you can rate them.
        </p>
      )}
    </div>
  )
}

// ---------- Morning ----------

function MorningFlow({ beliefs, yesterdayIds, onDone }: { beliefs: BeliefView[]; yesterdayIds: number[]; onDone: () => void }) {
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<DayTag[]>([])
  const [picks, setPicks] = useState<number[]>([])
  const [newRatings, setNewRatings] = useState<Record<number, number>>({})
  const [obstacle, setObstacle] = useState('')
  const [planFor, setPlanFor] = useState<number | null>(null)
  const [ifText, setIfText] = useState('')
  const [thenText, setThenText] = useState('')
  const [saved, setSaved] = useState<{ ifText: string; thenText: string } | null>(null)

  const byId = useMemo(() => new Map(beliefs.map((b) => [b.id, b])), [beliefs])
  const picked = picks.map((id) => byId.get(id)).filter((b): b is BeliefView => !!b)
  const cardSteps = picked.length
  const obstacleStep = 1 + cardSteps
  const planStep = obstacleStep + 1

  const choosePlanBelief = (id: number) => {
    const b = byId.get(id)
    if (!b) return
    setPlanFor(id)
    setIfText(IF_SUGGESTION[b.theme])
    setThenText(b.action ? b.action.replace(/\.$/, '') : THEN_SUGGESTION[b.theme])
  }

  const start = () => {
    const ids = pickMorning(
      beliefs.map((b) => ({ id: b.id, theme: b.theme, status: b.status, score: b.score })),
      { tags, yesterdayIds },
    )
    setPicks(ids)
    if (ids.length) choosePlanBelief(ids[0])
    setStep(1)
  }

  const save = async () => {
    for (const [id, score] of Object.entries(newRatings)) await rate(Number(id), score)
    const plan = { ifText: ifText.trim(), thenText: thenText.trim() }
    if (planFor && plan.ifText && plan.thenText) await addPlan({ beliefId: planFor, date: todayStr(), ...plan })
    await addCheckIn({ kind: 'morning', beliefIds: picks, tags, obstacle: obstacle.trim() || undefined })
    setSaved(plan)
  }

  if (saved)
    return (
      <div className="space-y-4">
        <PageTitle title="You're set" subtitle="Here's your plan for today." />
        {saved.ifText && saved.thenText && (
          <Card className="border-pine/30 bg-pine-soft">
            <p className="font-serif text-xl leading-snug">{formatPlan(saved.ifText, saved.thenText)}</p>
          </Card>
        )}
        <p className="text-[15px] text-muted">Come back tonight to log what happened and any evidence you noticed.</p>
        <Button className="w-full" onClick={onDone}>
          Done
        </Button>
      </div>
    )

  return (
    <div className="space-y-4">
      <FlowHeader title="Morning" step={step} total={planStep + 1} onClose={onDone} />

      {step === 0 && (
        <>
          <Card>
            <h2 className="mb-1 text-lg font-semibold">Anything on today?</h2>
            <p className="mb-3 text-[15px] text-muted">Beliefs that fit your day come first.</p>
            <div className="flex flex-wrap gap-2">
              {DAY_TAGS.map((t) => (
                <Chip key={t.id} active={tags.includes(t.id)} onClick={() => setTags((x) => (x.includes(t.id) ? x.filter((y) => y !== t.id) : [...x, t.id]))}>
                  {t.label}
                </Chip>
              ))}
            </div>
          </Card>
          <Button className="w-full" onClick={start} disabled={beliefs.length === 0}>
            {beliefs.length === 0 ? 'Add a belief first' : 'Next'}
          </Button>
        </>
      )}

      {step >= 1 && step <= cardSteps && (() => {
        const b = picked[step - 1]
        return (
          <>
            <Card>
              <div className="mb-3 flex items-center gap-2">
                <span className="text-sm text-muted">
                  {step} of {cardSteps}
                </span>
                <StatusBadge status={b.status} />
              </div>
              <p className="mb-4 font-serif text-[22px] leading-snug">{b.shown.text}</p>
              {b.shown.isBridge && (
                <p className="mb-4 rounded-xl bg-clay-soft px-3 py-2 text-sm text-clay">
                  This one feels far away right now, so you're working on a step you can believe. The full belief: “{b.text}”
                </p>
              )}
              <PictureTimer resetKey={b.id} />
              {b.status === 'unrated' && (
                <div className="mt-4 border-t border-line pt-4">
                  <ScoreSlider value={newRatings[b.id] ?? 5} onChange={(v) => setNewRatings((r) => ({ ...r, [b.id]: v }))} label="First rating: how true does this feel?" />
                </div>
              )}
            </Card>
            <NavButtons onBack={() => setStep(step - 1)} onNext={() => setStep(step + 1)} />
          </>
        )
      })()}

      {step === obstacleStep && (
        <>
          <Card>
            <h2 className="mb-1 text-lg font-semibold">Name the obstacle</h2>
            <p className="mb-3 text-[15px] text-muted">What inside you could get in the way today?</p>
            <TextArea
              value={obstacle}
              onChange={(e) => setObstacle(e.target.value)}
              placeholder="e.g. I'll want to over-give so she likes me. I'll wait until I feel ready."
            />
          </Card>
          <NavButtons onBack={() => setStep(step - 1)} onNext={() => setStep(step + 1)} />
        </>
      )}

      {step === planStep && (
        <>
          <Card>
            <h2 className="mb-1 text-lg font-semibold">One if-then plan</h2>
            <p className="mb-3 text-[15px] text-muted">The most proven tool here: decide exactly when and what you'll do.</p>
            <Label>Which belief are you backing up?</Label>
            <div className="mb-4 space-y-2">
              {picked.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => choosePlanBelief(b.id)}
                  aria-pressed={planFor === b.id}
                  className={`block w-full rounded-xl border px-3 py-2 text-left text-sm ${planFor === b.id ? 'border-pine bg-pine-soft' : 'border-line bg-white'}`}
                >
                  {b.text}
                </button>
              ))}
            </div>
            <Label htmlFor="if">If…</Label>
            <TextInput id="if" value={ifText} onChange={(e) => setIfText(e.target.value)} className="mb-3" />
            <Label htmlFor="then">then I'll…</Label>
            <TextArea id="then" rows={2} value={thenText} onChange={(e) => setThenText(e.target.value)} />
          </Card>
          <NavButtons onBack={() => setStep(step - 1)} onNext={save} nextLabel="Save my morning" />
        </>
      )}
    </div>
  )
}

// ---------- Night ----------

function NightFlow({
  beliefs,
  morning,
  plans,
  onDone,
}: {
  beliefs: BeliefView[]
  morning?: CheckIn
  plans: Plan[]
  onDone: () => void
}) {
  const [step, setStep] = useState(0)
  const [outcomes, setOutcomes] = useState<Record<number, Outcome>>(() =>
    Object.fromEntries(plans.filter((p) => p.outcome).map((p) => [p.id, p.outcome!])),
  )
  const byId = useMemo(() => new Map(beliefs.map((b) => [b.id, b])), [beliefs])
  const focus = useMemo(() => {
    const fromMorning = (morning?.beliefIds ?? []).map((id) => byId.get(id)).filter((b): b is BeliefView => !!b)
    if (fromMorning.length) return fromMorning
    return [...beliefs]
      .filter((b) => b.status !== 'graduated')
      .sort((a, b) => (a.score ?? 5) - (b.score ?? 5))
      .slice(0, 3)
  }, [beliefs, byId, morning])
  const [evidenceFor, setEvidenceFor] = useState<number | null>(focus[0]?.id ?? null)
  const [evidenceText, setEvidenceText] = useState('')
  const [added, setAdded] = useState<{ beliefId: number; text: string }[]>([])
  const [scores, setScores] = useState<Record<number, number>>({})
  const [mood, setMood] = useState<'good' | 'okay' | 'hard' | null>(null)
  const [compassion, setCompassion] = useState('')
  const [done, setDone] = useState(false)

  const addOne = () => {
    if (!evidenceFor || !evidenceText.trim()) return
    setAdded((a) => [...a, { beliefId: evidenceFor, text: evidenceText.trim() }])
    setEvidenceText('')
  }

  const save = async () => {
    for (const p of plans) if (outcomes[p.id]) await db.plans.update(p.id, { outcome: outcomes[p.id] })
    const pending = evidenceFor && evidenceText.trim() ? [...added, { beliefId: evidenceFor, text: evidenceText.trim() }] : added
    for (const e of pending) await addEvidence(e.beliefId, e.text)
    for (const [id, score] of Object.entries(scores)) await rate(Number(id), score)
    await addCheckIn({
      kind: 'night',
      beliefIds: focus.map((b) => b.id),
      mood: mood ?? undefined,
      compassion: compassion.trim() || undefined,
    })
    setDone(true)
  }

  if (done)
    return (
      <div className="space-y-4">
        <PageTitle title="Logged" subtitle={mood === 'hard' ? 'Hard days count too. You showed up.' : 'Every bit of evidence makes the next morning easier.'} />
        <Button className="w-full" onClick={onDone}>
          Done
        </Button>
      </div>
    )

  return (
    <div className="space-y-4">
      <FlowHeader title="Night" step={step} total={4} onClose={onDone} />

      {step === 0 && (
        <>
          <Card>
            <h2 className="mb-3 text-lg font-semibold">Did your plan happen?</h2>
            {plans.length === 0 && <p className="text-[15px] text-muted">No plan today. That's okay. Tomorrow morning, lock one in.</p>}
            {plans.map((p) => (
              <div key={p.id} className="mb-3">
                <p className="mb-2 font-serif text-lg leading-snug">{formatPlan(p.ifText, p.thenText)}</p>
                <div className="flex gap-2">
                  {(['yes', 'partly', 'no'] as Outcome[]).map((o) => (
                    <Chip key={o} active={outcomes[p.id] === o} onClick={() => setOutcomes((x) => ({ ...x, [p.id]: o }))}>
                      {o === 'yes' ? 'Yes' : o === 'partly' ? 'Partly' : 'Not today'}
                    </Chip>
                  ))}
                </div>
              </div>
            ))}
          </Card>
          <NavButtons onNext={() => setStep(1)} />
        </>
      )}

      {step === 1 && (
        <>
          <Card>
            <h2 className="mb-1 text-lg font-semibold">Evidence</h2>
            <p className="mb-3 text-[15px] text-muted">What happened today that proves one of these is true? Small things count.</p>
            <Label>For which belief?</Label>
            <select
              value={evidenceFor ?? ''}
              onChange={(e) => setEvidenceFor(Number(e.target.value))}
              className="mb-3 w-full rounded-xl border border-line bg-white px-3 py-2.5"
            >
              {focus.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.text}
                </option>
              ))}
              {beliefs
                .filter((b) => !focus.includes(b))
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.text}
                  </option>
                ))}
            </select>
            <TextArea value={evidenceText} onChange={(e) => setEvidenceText(e.target.value)} placeholder="e.g. She offered to pay and I let her. It felt good." />
            <Button kind="secondary" className="mt-2 w-full" onClick={addOne} disabled={!evidenceText.trim()}>
              Add and write another
            </Button>
            {added.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm">
                {added.map((e, i) => (
                  <li key={i} className="rounded-lg bg-cream px-3 py-2">
                    ✓ {e.text}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <NavButtons onBack={() => setStep(0)} onNext={() => setStep(2)} />
        </>
      )}

      {step === 2 && (
        <>
          <Card>
            <h2 className="mb-1 text-lg font-semibold">Re-rate</h2>
            <p className="mb-3 text-[15px] text-muted">Move a slider only if something shifted. Untouched ones aren't saved.</p>
            <div className="space-y-5">
              {focus.map((b) => (
                <div key={b.id}>
                  <p className="mb-1 text-[15px] leading-snug">{b.text}</p>
                  <ScoreSlider value={scores[b.id] ?? b.score ?? 5} onChange={(v) => setScores((s) => ({ ...s, [b.id]: v }))} label={scores[b.id] !== undefined ? 'New rating' : 'Current rating'} />
                </div>
              ))}
            </div>
          </Card>
          <NavButtons onBack={() => setStep(1)} onNext={() => setStep(3)} />
        </>
      )}

      {step === 3 && (
        <>
          <Card>
            <h2 className="mb-3 text-lg font-semibold">How was today?</h2>
            <div className="flex gap-2">
              {(['good', 'okay', 'hard'] as const).map((m) => (
                <Chip key={m} active={mood === m} onClick={() => setMood(m)}>
                  {m[0].toUpperCase() + m.slice(1)}
                </Chip>
              ))}
            </div>
            {mood === 'hard' && (
              <div className="mt-4 space-y-3">
                <p className="rounded-xl bg-clay-soft px-3 py-2 text-[15px] text-clay">
                  You are enough right now, and you're still growing. Being kind to yourself after a hard day helps you improve more than being harsh does.
                </p>
                <Label htmlFor="comp">What would you say to a friend who had this day?</Label>
                <TextArea id="comp" value={compassion} onChange={(e) => setCompassion(e.target.value)} />
              </div>
            )}
          </Card>
          <NavButtons onBack={() => setStep(2)} onNext={save} nextLabel="Save my night" />
        </>
      )}
    </div>
  )
}

// ---------- Shared flow bits ----------

function FlowHeader({ title, step, total, onClose }: { title: string; step: number; total: number; onClose: () => void }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold">{title}</h1>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-[15px] text-muted">
          Close
        </button>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step + 1}>
        <div className="h-full rounded-full bg-pine transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>
    </div>
  )
}

function NavButtons({ onBack, onNext, nextLabel = 'Next' }: { onBack?: () => void; onNext: () => void; nextLabel?: string }) {
  return (
    <div className="flex gap-2">
      {onBack && (
        <Button kind="secondary" className="flex-1" onClick={onBack}>
          Back
        </Button>
      )}
      <Button className="flex-[2]" onClick={onNext}>
        {nextLabel}
      </Button>
    </div>
  )
}
