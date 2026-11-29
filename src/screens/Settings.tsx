import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../actions'
import { Button, Card, Label, PageTitle, TextInput } from '../components/ui'
import { db, eraseAll, exportBackup, importBackup, seedIfEmpty, setSetting } from '../db'
import { todayStr } from '../logic'

export default function Settings() {
  const settings = useSettings()
  const [name, setName] = useState('')
  const [appName, setAppName] = useState('')
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (settings) {
      setName(settings.name)
      setAppName(settings.appName)
    }
  }, [settings])

  if (!settings) return null

  const doExport = async () => {
    const backup = await exportBackup(db)
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const fileName = `affirm-backup-${todayStr()}.json`
    const file = new File([blob], fileName, { type: 'application/json' })
    // On iPhone, the share sheet lets me save the file to Files or iCloud Drive.
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: fileName })
        setMsg('Backup ready.')
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)
    setMsg('Backup downloaded.')
  }

  const doImport = async (file: File) => {
    try {
      const data = JSON.parse(await file.text())
      if (!confirm('Replace everything in the app with this backup?')) return
      await importBackup(db, data)
      setMsg('Backup restored.')
    } catch (e) {
      setMsg(e instanceof SyntaxError ? 'That file is not a backup.' : (e as Error).message)
    }
  }

  return (
    <div className="space-y-4">
      <PageTitle title="Settings" />

      <Card className="space-y-4">
        <div>
          <Label htmlFor="name">Your first name</Label>
          <TextInput id="name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setSetting(db, 'name', name.trim())} placeholder="Used in SOS self-talk" autoComplete="given-name" />
          <p className="mt-1 text-sm text-muted">SOS cards talk to you by name, e.g. “{name.trim() || 'Alex'}, rejection is information.”</p>
        </div>
        <div>
          <Label htmlFor="appname">App name</Label>
          <TextInput id="appname" value={appName} onChange={(e) => setAppName(e.target.value)} onBlur={() => setSetting(db, 'appName', appName.trim() || 'Affirm')} />
          <p className="mt-1 text-sm text-muted">Changes the title inside the app. The Home Screen icon keeps the name it was added with.</p>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">Backup</h2>
        <p className="text-sm text-muted">Everything lives only on this phone. Export a backup now and then and save it to Files or iCloud Drive.</p>
        <Button className="w-full" onClick={doExport}>
          Export backup
        </Button>
        <Button kind="secondary" className="w-full" onClick={() => fileRef.current?.click()}>
          Restore from backup
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) doImport(f)
            e.target.value = ''
          }}
        />
        {msg && <p className="text-center text-sm text-pine" role="status">{msg}</p>}
      </Card>

      <Card className="space-y-2">
        <h2 className="text-lg font-semibold">Coming next</h2>
        <p className="text-sm text-muted">AI coach (bridge steps, rewriter, limiting-belief finder), weekly review, reminders and voice recordings.</p>
      </Card>

      <Card className="space-y-2">
        <h2 className="text-lg font-semibold">About</h2>
        <p className="text-sm text-muted">
          This is a self-help tool, not therapy. If you're in crisis or thinking about harming yourself, call the Thailand mental health hotline <b>1323</b>, emergency <b>1669</b>, or your local emergency number.
        </p>
      </Card>

      <Button
        kind="danger"
        className="w-full"
        onClick={async () => {
          if (!confirm('Erase all your data and start over with the starter beliefs? Export a backup first if you want to keep anything.')) return
          await eraseAll(db)
          await seedIfEmpty(db)
          setMsg('Started over.')
        }}
      >
        Erase everything and start over
      </Button>
    </div>
  )
}
