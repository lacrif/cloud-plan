import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RAW, UPLOAD, href, useRoute } from '@/lib/route'
import { Header } from '@/components/Header'
import { JsonView } from '@/components/JsonView'
import { BeforeAfter } from '@/components/BeforeAfter'
import { LoadReport } from '@/components/LoadReport'
import { KINDS, Toolbar } from '@/components/Toolbar'
import { loadReport } from '@/lib/data'
import { resourceMatches } from '@/lib/whatif'
import type { ResourceChange } from '@/lib/whatif'
import type { WhatIfReport } from '@/types'

const PAGE_SIZES = [20, 50, 100] as const

const isNoop = (c: ResourceChange) => c.changeType === 'NoChange' || c.changeType === 'Ignore'

function Report({ r }: { r: WhatIfReport }) {
  const [route] = useRoute()
  // Ressources dépliées par id (toutes repliées au départ).
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [query, setQuery] = useState('')
  const [hideSame, setHideSame] = useState(true)
  const [kinds, setKinds] = useState<string[]>([])
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0])
  const [page, setPage] = useState(0)
  if (r.changes.length === 0) {
    return <p className="text-sm text-muted-foreground">No resource in this what-if.</p>
  }
  if (route === RAW) return <JsonView value={r} className="max-h-[75vh]" />
  // Ressources modifiées d'abord, puis inchangées et ignorées.
  const changes = [...r.changes].sort((a, b) => Number(isNoop(a)) - Number(isNoop(b)))
  const q = query.trim().toLowerCase()
  const shown = changes.filter((c) => (kinds.length === 0 || kinds.includes(c.changeType)) && (!q || resourceMatches(c, q)))
  const pages = Math.max(1, Math.ceil(shown.length / pageSize))
  const cur = Math.min(page, pages - 1)
  const first = cur * pageSize
  const visible = shown.slice(first, first + pageSize)
  const filtered = q !== '' || kinds.length > 0
  // Pendant une recherche, les ressources trouvées sont dépliées par défaut.
  const isOpen = (id: string) => open[id] ?? q !== ''
  const allOpen = visible.length > 0 && visible.every((c) => isOpen(c.resourceId))
  const setAll = (v: boolean) => setOpen(Object.fromEntries(visible.map((c) => [c.resourceId, v])))
  return (
    <div className="space-y-3">
      <Toolbar query={query} onQuery={(v) => { setQuery(v); setPage(0) }} kinds={kinds} onKinds={(v) => { setKinds(v); setPage(0) }}
        hideSame={hideSame} onHideSame={setHideSame}
        counts={Object.fromEntries(KINDS.map(([t]) => [t, changes.filter((c) => c.changeType === t).length]))}
        allOpen={allOpen} onToggleAll={() => setAll(!allOpen)} filtered={filtered}
        onReset={() => { setQuery(''); setKinds([]); setPage(0) }} />
      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full table-fixed text-left text-sm">
          <colgroup><col className="w-8" /><col className="w-[28%]" /><col className="w-[30%]" /><col /><col className="w-28" /></colgroup>
          <thead className="border-b bg-muted text-xs text-muted-foreground">
            <tr><th className="py-2 pl-3" /><th className="p-2">Resource</th><th className="p-2">Type</th><th className="p-2">Properties</th><th className="py-2 pl-2 pr-3 text-right">Status</th></tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <BeforeAfter key={c.resourceId} change={c} query={q} hideSame={hideSame} open={isOpen(c.resourceId)}
                onToggle={() => setOpen((o) => ({ ...o, [c.resourceId]: !isOpen(c.resourceId) }))} />
            ))}
          </tbody>
        </table>
      </div>
      {shown.length > 0 && (
        <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <span aria-live="polite">{first + 1} - {first + visible.length} of {shown.length}</span>
          <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5">
            Rows per page
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0) }} aria-label="Resources per page"
              className="h-8 rounded-lg border bg-background px-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <Button variant="outline" size="icon-sm" disabled={cur === 0} onClick={() => setPage(0)} aria-label="First page" title="First page"><ChevronsLeft /></Button>
          <Button variant="outline" size="sm" disabled={cur === 0} onClick={() => setPage(cur - 1)}><ChevronLeft />Previous</Button>
          <span>Page {cur + 1} / {pages}</span>
          <Button variant="outline" size="sm" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next<ChevronRight /></Button>
          <Button variant="outline" size="icon-sm" disabled={cur >= pages - 1} onClick={() => setPage(pages - 1)} aria-label="Last page" title="Last page"><ChevronsRight /></Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [route, go] = useRoute()
  const [report, setReport] = useState<WhatIfReport>()
  const [error, setError] = useState<string>()
  const [sample, setSample] = useState(false)
  useEffect(() => { loadReport().then((x) => { setReport(x.report); setSample(x.sample) }).catch((e: Error) => setError(e.message)) }, [])
  const load = (r: WhatIfReport) => { setReport(r); setSample(false); setError(undefined); go('') }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[96rem] space-y-6 px-10 py-8">
        {route === UPLOAD ? <LoadReport onLoad={load} /> : (
          <>
            {sample && <p className="text-sm text-muted-foreground">Built-in sample shown.</p>}
            {error && !report ? <p className="text-sm text-muted-foreground">No report served with the site ({error}): <a className="underline" href={href(UPLOAD)}>load one</a>.</p>
              : report ? <Report r={report} /> : <p className="text-sm text-muted-foreground">Loading…</p>}
          </>
        )}
      </main>
    </>
  )
}
