import { useEffect, useRef } from 'react'
import { ChevronsDownUp, ChevronsUpDown, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const KINDS = [
  ['Modify', 'Modified', 'bg-primary'],
  ['Create', 'Created', 'bg-emerald-500'],
  ['Delete', 'Deleted', 'bg-red-500'],
] as const

interface Props {
  query: string
  onQuery: (q: string) => void
  kinds: string[]
  onKinds: (k: string[]) => void
  counts: Record<string, number>
  hideSame: boolean
  onHideSame: (v: boolean) => void
  allOpen: boolean
  onToggleAll: () => void
  filtered: boolean
  onReset: () => void
}

/** Barre d'outils collante : recherche (raccourci « / »), filtres par type de changement, options, résultat. */
export function Toolbar(p: Props) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (e.key === '/' && !/INPUT|TEXTAREA/.test(t.tagName)) { e.preventDefault(); input.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <div className="sticky top-0 z-10 -mx-10 border-b bg-background/95 px-10 py-2.5 backdrop-blur">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="relative min-w-64 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input ref={input} type="search" value={p.query} onChange={(e) => p.onQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { p.onQuery(''); input.current?.blur() } }}
            placeholder="Filter resources, properties, values…  ( / )" aria-label="Filter"
            className="h-8 w-full rounded-lg border bg-background pl-8 pr-8 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden" />
          {p.query && (
            <button type="button" onClick={() => { p.onQuery(''); input.current?.focus() }} aria-label="Clear filter"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Change type">
          {KINDS.map(([type, label, dot]) => {
            const on = p.kinds.includes(type)
            return (
              <Button key={type} variant={on ? 'default' : 'outline'} size="sm" aria-pressed={on} disabled={!p.counts[type] && !on}
                onClick={() => p.onKinds(on ? p.kinds.filter((x) => x !== type) : [...p.kinds, type])}>
                <span className={`size-2 rounded-full ${dot}`} aria-hidden />
                {label}
              </Button>
            )
          })}
        </div>

        <label className="flex cursor-pointer items-center gap-1.5 text-sm">
          <input type="checkbox" checked={p.hideSame} onChange={(e) => p.onHideSame(e.target.checked)} className="size-4 accent-primary" />
          Hide unchanged properties
        </label>

        <Button variant="outline" size="sm" onClick={p.onToggleAll} title={p.allOpen ? 'Collapse all shown resources' : 'Expand all shown resources'}>
          {p.allOpen ? <ChevronsDownUp /> : <ChevronsUpDown />}
          {p.allOpen ? 'Collapse all' : 'Expand all'}
        </Button>

        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          {p.filtered && <Button variant="ghost" size="sm" onClick={p.onReset}>Reset</Button>}
        </div>
      </div>
    </div>
  )
}
