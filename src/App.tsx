import { useEffect, useState, type ReactNode } from 'react'
import { useSettings } from './actions'
import Today from './screens/Today'
import Beliefs from './screens/Beliefs'
import Journal from './screens/Journal'
import Sos from './screens/Sos'
import Settings from './screens/Settings'

export type Tab = 'today' | 'beliefs' | 'journal' | 'sos' | 'settings'

const ICONS: Record<Tab, ReactNode> = {
  today: <path d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.4-6.4-1.4 1.4M7 17l-1.4 1.4m12.8 0L17 17M7 7 5.6 5.6M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />,
  beliefs: <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />,
  journal: <path d="M6 4h10a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 0-2Zm3 5h6m-6 4h4" />,
  sos: <path d="M12 3 4 6v6c0 4.4 3.4 8.3 8 9 4.6-.7 8-4.6 8-9V6l-8-3Zm0 6v4m0 3h.01" />,
  settings: <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.3 7.3 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.3 7.3 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.3 7.3 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.3 7.3 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z" />,
}

const LABELS: Record<Tab, string> = {
  today: 'Today',
  beliefs: 'Beliefs',
  journal: 'Journal',
  sos: 'SOS',
  settings: 'Settings',
}

export default function App() {
  const [tab, setTab] = useState<Tab>('today')
  const [openBelief, setOpenBelief] = useState<number | null>(null)
  const settings = useSettings()

  useEffect(() => {
    if (settings?.appName) document.title = settings.appName
  }, [settings?.appName])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, openBelief])

  const go = (t: Tab) => {
    setTab(t)
    setOpenBelief(null)
  }
  const showBelief = (id: number) => {
    setTab('beliefs')
    setOpenBelief(id)
  }

  return (
    <div className="mx-auto min-h-full max-w-xl">
      <main className="px-4 pt-[max(env(safe-area-inset-top),16px)] pb-[calc(env(safe-area-inset-bottom)+88px)]">
        {tab === 'today' && <Today onOpenBelief={showBelief} />}
        {tab === 'beliefs' && <Beliefs openId={openBelief} onOpen={setOpenBelief} />}
        {tab === 'journal' && <Journal onOpenBelief={showBelief} />}
        {tab === 'sos' && <Sos />}
        {tab === 'settings' && <Settings />}
      </main>
      <nav
        className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
        aria-label="Main"
      >
        <div className="mx-auto flex max-w-xl">
          {(Object.keys(LABELS) as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => go(t)}
              aria-current={tab === t ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 pt-2 pb-1.5 text-[11px] font-medium ${
                tab === t ? 'text-pine' : 'text-muted'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICONS[t]}
              </svg>
              {LABELS[t]}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
