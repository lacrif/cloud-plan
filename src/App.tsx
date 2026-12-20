import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { HELP, RAW, UPLOAD, href, useRoute } from '@/lib/route'
import { Header } from '@/components/Header'
import { JsonView } from '@/components/JsonView'
import { BeforeAfter } from '@/components/BeforeAfter'
import { Help } from '@/components/Help'
import { LoadReport } from '@/components/LoadReport'
import { KINDS, Toolbar } from '@/components/Toolbar'
import { gitlabEnabled, gitlabRequired, gitlabSignIn, gitlabSignedIn } from '@/lib/gitlab'
import { loadReport, loadReportFromUrl } from '@/lib/data'
import { resourceMatches } from '@/lib/whatif'
import type { ResourceChange } from '@/lib/whatif'
import type { WhatIfReport } from '@/types'

const PAGE_SIZES = [20, 50, 100] as const

const isNoop = (c: ResourceChange) => c.changeType === 'NoChange' || c.changeType === 'Ignore'

function Report({ r, query, onQuery }: { r: WhatIfReport; query: string; onQuery: (q: string) => void }) {
  const [route] = useRoute()
  // Ressources dépliées par id (toutes repliées au départ).
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [hideSame, setHideSame] = useState(true)
  const [level, setLevel] = useState(0)
  const [kinds, setKinds] = useState<string[]>([])
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZES[0])
  const [page, setPage] = useState(0)
  // Nouvelle recherche (saisie dans le bandeau) : retour à la première page.
  const [lastQuery, setLastQuery] = useState(query)
  if (lastQuery !== query) { setLastQuery(query); setPage(0) }
  if (r.changes.length === 0) {
    return <p className="text-sm text-muted-foreground">No resource in this what-if.</p>
  }
  if (route === RAW) return <JsonView value={r} className="max-h-[75dvh]" />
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
      <Toolbar kinds={kinds} onKinds={(v) => { setKinds(v); setPage(0) }}
        hideSame={hideSame} onHideSame={setHideSame} level={level} onLevel={setLevel}
        counts={Object.fromEntries(KINDS.map(([t]) => [t, changes.filter((c) => c.changeType === t).length]))}
        allOpen={allOpen} onToggleAll={() => setAll(!allOpen)} filtered={filtered}
        onReset={() => { onQuery(''); setKinds([]); setPage(0) }} />
      <div className="overflow-x-auto rounded-lg border bg-card">
        <table className="w-full table-fixed text-left text-sm">
          <colgroup><col className="w-8" /><col className="md:w-[28%]" /><col className="w-0 md:w-[30%]" /><col className="w-0 md:w-auto" /><col className="w-24 sm:w-28" /></colgroup>
          <thead className="border-b bg-muted text-xs text-muted-foreground">
            <tr><th className="py-2 pl-3" /><th className="p-2">Resource</th><th className="p-2 max-md:invisible max-md:w-0 max-md:overflow-hidden max-md:!p-0">Type</th><th className="p-2 max-md:invisible max-md:w-0 max-md:overflow-hidden max-md:!p-0">Properties</th><th className="py-2 pl-2 pr-3 text-right">Status</th></tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <BeforeAfter key={c.resourceId} change={c} query={q} hideSame={hideSame} level={level} open={isOpen(c.resourceId)}
                onToggle={() => setOpen((o) => ({ ...o, [c.resourceId]: !isOpen(c.resourceId) }))} />
            ))}
          </tbody>
        </table>
      </div>
      {shown.length > 0 && (
        <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <span aria-live="polite">{first + 1} - {first + visible.length} of {shown.length}</span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <label className="flex items-center gap-1.5">
            Rows per page
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0) }} aria-label="Resources per page"
              className="h-9 rounded-lg border bg-background px-2 text-base text-foreground sm:h-8 sm:text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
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

export default function App({ authError }: { authError?: string }) {
  const [route, go] = useRoute()
  const [report, setReport] = useState<WhatIfReport>()
  const [error, setError] = useState<string>()
  // Rapport demandé par le paramètre ?url=… (échec : message dédié, sans repli sur l'exemple).
  const [remote, setRemote] = useState<{ url: string; error?: string } | undefined>(() => {
    const u = new URLSearchParams(location.search).get('url')?.trim()
    return u ? { url: u } : undefined
  })
  const [query, setQuery] = useState('')
  useEffect(() => {
    if (remote) {
      loadReportFromUrl(remote.url).then(setReport).catch((e: Error) => setRemote({ url: remote.url, error: e.message }))
      return
    }
    loadReport().then((x) => { setReport(x.report) }).catch((e: Error) => setError(e.message))
    // Chargement unique au démarrage.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const load = (r: WhatIfReport) => { setReport(r); setError(undefined); go('') }

  if (gitlabRequired && !gitlabSignedIn()) return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-bold">Sign in required</h1>
      {authError && <p role="alert" className="text-sm text-destructive">{authError}</p>}
      <p className="text-sm text-muted-foreground">This site is reserved for GitLab users.</p>
      <button type="button" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" onClick={() => void gitlabSignIn()}>Sign in with GitLab</button>
    </main>
  )

  return (
    <>
      {/* La recherche du bandeau ne sert que dans l'aperçu d'un rapport chargé. */}
      <Header search={route !== RAW && route !== UPLOAD && route !== HELP && report && report.changes.length > 0 ? { query, onQuery: setQuery } : undefined} />
      <main className="mx-auto max-w-[96rem] space-y-6 px-4 pb-5 pt-1 sm:px-10 sm:pb-8 sm:pt-2">
        {authError && <p role="alert" className="text-sm text-destructive">{authError}</p>}
        {route === HELP ? <Help /> : route === UPLOAD ? <LoadReport onLoad={load} /> : (
          <>
            {remote?.error && !report ? <p role="alert" className="text-sm text-destructive">Could not load <span className="break-all font-mono">{remote.url}</span>: {remote.error}. <a className="underline" href={href(UPLOAD)}>Load a report manually</a>.
              {gitlabEnabled && !gitlabSignedIn() && <> If the file is on the private GitLab, <button type="button" className="underline" onClick={() => void gitlabSignIn()}>sign in with GitLab</button>.</>}</p>
              : error && !report ? <p className="text-sm text-muted-foreground">No report served with the site ({error}): <a className="underline" href={href(UPLOAD)}>load one</a>.</p>
              : report ? <Report r={report} query={query} onQuery={setQuery} /> : <p className="text-sm text-muted-foreground">Loading…</p>}
          </>
        )}
      </main>
    </>
  )
}
