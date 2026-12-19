import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { loadAwsSample, loadReportFromUrl, loadSample, loadTerraformSample, parseReport } from '@/lib/data'
import type { WhatIfReport } from '@/types'

type Mode = 'paste' | 'file' | 'url' | 'demo'
const MODES: { id: Mode; label: string }[] = [
  { id: 'paste', label: 'Paste' },
  { id: 'file', label: 'Upload' },
  { id: 'url', label: 'Web link' },
  { id: 'demo', label: 'Demo' },
]

/** Charge un whatif.json depuis l'interface : JSON collé, fichier téléversé ou lien web. */
export function LoadReport({ onLoad }: { onLoad: (r: WhatIfReport) => void }) {
  const [mode, setMode] = useState<Mode>('paste')
  const [text, setText] = useState('')
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const run = async (get: () => WhatIfReport | Promise<WhatIfReport>) => {
    setBusy(true); setError(undefined)
    try { onLoad(await get()) } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  const fromFile = (f?: File) => { if (f) void run(async () => parseReport(await f.text())) }

  return (
    <section className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-2 w-full text-sm font-semibold sm:w-auto">Load a what-if or Terraform plan (JSON)</h2>
        {MODES.map((m) => (
          <Button key={m.id} size="sm" variant={mode === m.id ? 'default' : 'outline'} onClick={() => setMode(m.id)}>{m.label}</Button>
        ))}
      </div>
      {mode === 'paste' && (
        <div className="space-y-2">
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder='{"changes": [...]}  or  {"resource_changes": [...]}' spellCheck={false}
            className="h-40 w-full rounded-md border bg-background p-2 font-mono text-base outline-none sm:text-xs focus-visible:ring-2 focus-visible:ring-ring" />
          <Button size="sm" disabled={busy || !text.trim()} onClick={() => void run(() => parseReport(text))}>Show</Button>
        </div>
      )}
      {mode === 'file' && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); fromFile(e.dataTransfer.files[0]) }}
          className="flex flex-col items-center gap-2 rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          <span>Drop a .json file here, or</span>
          <Button size="sm" disabled={busy} onClick={() => input.current?.click()}>Choose a file</Button>
          <input ref={input} type="file" accept=".json,application/json" hidden onChange={(e) => { fromFile(e.target.files?.[0]); e.target.value = '' }} />
        </div>
      )}
      {mode === 'url' && (
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); void run(() => loadReportFromUrl(url.trim())) }}>
          <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/whatif.json or plan.json"
            className="h-9 min-w-0 flex-1 rounded-md border bg-background px-2 text-base outline-none sm:h-8 sm:text-sm focus-visible:ring-2 focus-visible:ring-ring" />
          <Button size="sm" type="submit" disabled={busy || !url.trim()}>Load</Button>
        </form>
      )}
      {mode === 'demo' && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Load an example:</span>
          <Button size="sm" disabled={busy} onClick={() => void run(loadTerraformSample)}>Load Terraform plan</Button>
          <Button size="sm" disabled={busy} onClick={() => void run(loadAwsSample)}>Load AWS plan</Button>
          <Button size="sm" disabled={busy} onClick={() => void run(loadSample)}>Load what-if</Button>
        </div>
      )}
      {error && <p className="text-sm text-destructive">Failed: {error}.</p>}
    </section>
  )
}
