import { useEffect, useState, type ReactNode } from 'react'
import type { Status } from '../logic'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-paper p-4 shadow-sm ${className}`}>{children}</div>
}

type ButtonKind = 'primary' | 'secondary' | 'ghost' | 'danger'
const BUTTON_STYLES: Record<ButtonKind, string> = {
  primary: 'bg-pine text-white active:bg-pine/90 disabled:bg-pine/40',
  secondary: 'bg-pine-soft text-pine active:bg-pine-soft/70',
  ghost: 'text-pine active:bg-pine-soft',
  danger: 'bg-red-50 text-red-700 active:bg-red-100',
}

export function Button({
  children,
  kind = 'primary',
  className = '',
  ...rest
}: { children: ReactNode; kind?: ButtonKind } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-xl px-4 py-2.5 text-[15px] font-semibold transition-colors ${BUTTON_STYLES[kind]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-10 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
        active ? 'border-pine bg-pine text-white' : 'border-line bg-paper text-ink'
      }`}
    >
      {children}
    </button>
  )
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <header className="mb-4">
      <h1 className="font-serif text-[28px] leading-tight font-semibold">{title}</h1>
      {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
    </header>
  )
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-muted">
      {children}
    </label>
  )
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className={`w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-pine ${props.className ?? ''}`}
    />
  )
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-line bg-white px-3 py-2.5 outline-none focus:border-pine ${props.className ?? ''}`}
    />
  )
}

const STATUS_STYLE: Record<Status, { label: string; cls: string }> = {
  unrated: { label: 'Not rated', cls: 'bg-stone-100 text-stone-600' },
  bridge: { label: 'Bridge', cls: 'bg-clay-soft text-clay' },
  active: { label: 'Active', cls: 'bg-pine-soft text-pine' },
  graduated: { label: 'Graduated', cls: 'bg-sky-soft text-sky-800' },
}

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS_STYLE[status]
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>
}

export function ScoreBadge({ score }: { score: number | null }) {
  return (
    <span className="min-w-9 rounded-lg bg-cream px-1.5 py-0.5 text-center text-sm font-bold tabular-nums">
      {score === null ? '–' : formatScore(score)}
    </span>
  )
}

export function formatScore(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}

/** 0–10 slider in half steps. */
export function ScoreSlider({
  value,
  onChange,
  label = 'How true does this feel right now?',
}: {
  value: number
  onChange: (v: number) => void
  label?: string
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-sm text-muted">{label}</span>
        <span className="text-xl font-bold tabular-nums text-pine">{formatScore(value)}</span>
      </div>
      <input
        type="range"
        min={0}
        max={10}
        step={0.5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-8 w-full"
        aria-label={label}
      />
      <div className="flex justify-between text-xs text-muted">
        <span>Not at all</span>
        <span>Completely</span>
      </div>
    </div>
  )
}

/** Tiny score-over-time chart on a fixed 0–10 scale. */
export function Sparkline({ scores, width = 96, height = 28 }: { scores: number[]; width?: number; height?: number }) {
  if (scores.length === 0) return null
  const pad = 3
  const x = (i: number) => (scores.length === 1 ? width / 2 : pad + (i * (width - pad * 2)) / (scores.length - 1))
  const y = (s: number) => height - pad - (s / 10) * (height - pad * 2)
  const points = scores.map((s, i) => `${x(i)},${y(s)}`).join(' ')
  const last = scores.length - 1
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <line x1={pad} x2={width - pad} y1={y(4)} y2={y(4)} stroke="var(--color-line)" strokeDasharray="2 3" />
      {scores.length > 1 && <polyline points={points} fill="none" stroke="var(--color-pine)" strokeWidth={2} strokeLinejoin="round" />}
      <circle cx={x(last)} cy={y(scores[last])} r={3} fill="var(--color-pine)" />
    </svg>
  )
}

/** Larger chart for the belief detail screen. */
export function ScoreChart({ ratings }: { ratings: { date: string; score: number }[] }) {
  if (ratings.length === 0) return <p className="text-sm text-muted">No ratings yet.</p>
  const w = 320
  const h = 120
  const pad = 16
  const x = (i: number) => (ratings.length === 1 ? w / 2 : pad + (i * (w - pad * 2)) / (ratings.length - 1))
  const y = (s: number) => h - pad - (s / 10) * (h - pad * 2)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Rating over time">
      {[0, 4, 8, 10].map((g) => (
        <g key={g}>
          <line x1={pad} x2={w - pad} y1={y(g)} y2={y(g)} stroke="var(--color-line)" strokeDasharray={g === 4 || g === 8 ? '3 3' : undefined} />
          <text x={2} y={y(g) + 4} fontSize={10} fill="var(--color-muted)">
            {g}
          </text>
        </g>
      ))}
      {ratings.length > 1 && (
        <polyline
          points={ratings.map((r, i) => `${x(i)},${y(r.score)}`).join(' ')}
          fill="none"
          stroke="var(--color-pine)"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      )}
      {ratings.map((r, i) => (
        <circle key={i} cx={x(i)} cy={y(r.score)} r={3.5} fill="var(--color-pine)" />
      ))}
    </svg>
  )
}

/** "Picture the steps" countdown. */
export function PictureTimer({ seconds = 10, resetKey }: { seconds?: number; resetKey: unknown }) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    setLeft(null)
  }, [resetKey])
  useEffect(() => {
    if (left === null || left <= 0) return
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  const running = left !== null && left > 0
  const done = left === 0
  return (
    <button
      type="button"
      onClick={() => setLeft(seconds)}
      className={`flex w-full items-center justify-center gap-3 rounded-xl border px-4 py-3 text-[15px] font-medium ${
        done ? 'border-pine bg-pine-soft text-pine' : 'border-line bg-cream text-ink'
      }`}
    >
      <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-base font-bold tabular-nums text-pine">
        {running ? left : done ? '✓' : seconds}
      </span>
      <span className="text-left">
        {running
          ? 'See yourself doing it, step by step…'
          : done
            ? 'Nice. Tap to picture it again.'
            : 'Tap and picture yourself doing it (10 sec)'}
      </span>
    </button>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line p-6 text-center text-[15px] text-muted">{children}</p>
}
