import { useState } from 'react'
import { ChevronsDownUp, ChevronsUpDown, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const KINDS = [
  ['Modify', 'Modified', 'bg-primary'],
  ['Create', 'Created', 'bg-emerald-500'],
  ['Delete', 'Deleted', 'bg-red-500'],
] as const

const LEVELS = [0, 1, 2, 3, 4] as const

interface Props {
  kinds: string[]
  onKinds: (k: string[]) => void
  counts: Record<string, number>
  hideSame: boolean
  onHideSame: (v: boolean) => void
  level: number
  onLevel: (n: number) => void
  allOpen: boolean
  onToggleAll: () => void
  filtered: boolean
  onReset: () => void
}

/** Barre d'outils collante (la recherche est dans le bandeau) : filtres par type de changement, options, résultat. */
export function Toolbar(p: Props) {
  // Sur téléphone, les options sont regroupées derrière un seul bouton de menu.
  const [menu, setMenu] = useState(false)
  const active = p.kinds.length + (p.level > 0 ? 1 : 0) + (p.hideSame ? 0 : 1)
  return (
    <div className="z-10 -mx-4 border-b bg-background/95 px-4 py-2.5 backdrop-blur sm:sticky sm:top-0 sm:-mx-10 sm:px-10">
      <Button variant="outline" size="sm" className="sm:hidden" aria-expanded={menu} aria-controls="table-options" onClick={() => setMenu(!menu)}>
        <SlidersHorizontal />
        Filters{active > 0 && <span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{active}</span>}
      </Button>
      <div id="table-options" className={`${menu ? 'mt-2 flex' : 'hidden'} flex-wrap items-center gap-x-3 gap-y-2 sm:mt-0 sm:flex`}>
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

        <label className="flex items-center gap-1.5 text-sm">
          Group properties
          <select value={p.level} onChange={(e) => p.onLevel(Number(e.target.value))} aria-label="Property grouping level"
            className="h-9 rounded-lg border bg-background px-2 text-base text-foreground sm:h-8 sm:text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {LEVELS.map((n) => <option key={n} value={n}>{n === 0 ? 'Level 0 (no grouping)' : `Level ${n}`}</option>)}
          </select>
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
