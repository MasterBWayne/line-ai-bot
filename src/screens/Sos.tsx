import { useState } from 'react'
import { addCheckIn, useSettings } from '../actions'
import { Button, Card, Label, PageTitle, TextArea } from '../components/ui'
import { addressed } from '../logic'

type SosId = 'date' | 'sales' | 'rejection' | 'harsh'

const CARDS: { id: SosId; title: string; blurb: string }[] = [
  { id: 'date', title: 'Before a date', blurb: 'Slow down and be curious.' },
  { id: 'sales', title: 'Before a sales call', blurb: 'Listen first, help for real.' },
  { id: 'rejection', title: 'After a rejection', blurb: 'A 2-minute debrief.' },
  { id: 'harsh', title: 'Harsh self-talk', blurb: 'Kindness, then one small step.' },
]

const DEBRIEF = ['What information did I get?', 'What did I do well?', "What will I try next time?"]

export default function Sos() {
  const settings = useSettings()
  const [open, setOpen] = useState<SosId | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)
  if (!settings) return null
  const say = (s: string) => addressed(settings.name, s)

  const close = () => {
    setOpen(null)
    setNotes({})
    setSaved(false)
  }

  if (!open)
    return (
      <div className="space-y-4">
        <PageTitle title="SOS" subtitle="For the moment right before or after something hard. Works offline." />
        <div className="grid grid-cols-2 gap-3">
          {CARDS.map((c) => (
            <button key={c.id} type="button" onClick={() => setOpen(c.id)} className="flex min-h-32 flex-col justify-end rounded-2xl bg-pine p-4 text-left text-white active:bg-pine/90">
              <span className="text-lg leading-tight font-semibold">{c.title}</span>
              <span className="mt-1 text-sm text-white/80">{c.blurb}</span>
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-muted">These talk to you as “you” or by name. That small distance calms emotions better than “I”.</p>
      </div>
    )

  return (
    <div className="space-y-4">
      <button type="button" onClick={close} className="min-h-11 text-[15px] font-medium text-pine">
        ‹ SOS
      </button>

      {open === 'date' && (
        <SosCard
          lines={[
            say('You can take your time.'),
            'Whether you really like her matters more than whether she could be the one.',
            "You don't need to perform. Be playful, honest and relaxed.",
          ]}
          step="Ask one curious question, then really listen to the answer."
        />
      )}

      {open === 'sales' && (
        <SosCard
          lines={[
            say('People feel better after talking to you.'),
            'They say yes because you truly help them.',
            "You don't need to fix or convince anyone. Understand them first.",
          ]}
          step="Ask what they actually need, and listen for at least the first two minutes."
        />
      )}

      {open === 'harsh' && (
        <SosCard
          lines={[
            say('You are enough right now, and you are still growing.'),
            'What would you say to a friend who felt like this? Say that to yourself.',
            "Showing up imperfectly is how mastery is built.",
          ]}
          step="Pick the smallest next step you can do in the next 5 minutes."
        />
      )}

      {open === 'rejection' && (
        <>
          <Card className="bg-pine text-white">
            <p className="font-serif text-2xl leading-snug">{say('Rejection is information.')}</p>
            <p className="mt-2 text-white/85">It isn't a judgment of your worth. You did the brave part.</p>
          </Card>
          {saved ? (
            <>
              <Card>
                <p className="text-[15px]">Saved to your journal. Every ask makes the next one easier.</p>
              </Card>
              <Button className="w-full" onClick={close}>
                Done
              </Button>
            </>
          ) : (
            <>
              <Card className="space-y-4">
                {DEBRIEF.map((q) => (
                  <div key={q}>
                    <Label>{q}</Label>
                    <TextArea rows={2} value={notes[q] ?? ''} onChange={(e) => setNotes((n) => ({ ...n, [q]: e.target.value }))} />
                  </div>
                ))}
              </Card>
              <Button
                className="w-full"
                disabled={!Object.values(notes).some((v) => v.trim())}
                onClick={async () => {
                  await addCheckIn({ kind: 'debrief', beliefIds: [], notes })
                  setSaved(true)
                }}
              >
                Save debrief
              </Button>
            </>
          )}
        </>
      )}
    </div>
  )
}

function SosCard({ lines, step }: { lines: string[]; step: string }) {
  return (
    <>
      <Card className="space-y-3 bg-pine text-white">
        <p className="font-serif text-2xl leading-snug">{lines[0]}</p>
        {lines.slice(1).map((l) => (
          <p key={l} className="text-[17px] text-white/90">
            {l}
          </p>
        ))}
      </Card>
      <Card>
        <p className="text-xs font-semibold tracking-wide text-pine uppercase">Your one step</p>
        <p className="mt-1 text-[17px]">{step}</p>
      </Card>
    </>
  )
}
