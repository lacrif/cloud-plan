import { Fragment } from 'react'
import { ChevronRight } from 'lucide-react'
import { ResourceIcon } from '@/components/ResourceIcon'
import { changeRows, resourceName, resourceType, rowMatches } from '@/lib/whatif'
import type { ResourceChange, Row } from '@/lib/whatif'

const KIND = {
  create: ['Created', 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300'],
  modify: ['Modified', 'bg-primary/15 text-orange-700 border-primary/40 dark:text-primary'],
  delete: ['Deleted', 'bg-red-500/15 text-red-700 border-red-500/30 dark:text-red-300'],
  same: ['Unchanged', 'bg-muted text-muted-foreground border-border'],
} as const

const ROW = {
  create: 'border-l-emerald-500',
  modify: 'border-l-primary',
  delete: 'border-l-red-500',
  same: 'border-l-transparent text-muted-foreground',
} as const

const AFTER = {
  create: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  modify: 'bg-primary/10 text-orange-700 dark:text-primary',
  delete: 'bg-red-500/10 text-red-700 dark:text-red-300',
  same: '',
} as const

/** Segments d'un chemin pointé ; l'indice `[n]` reste collé au segment qui le précède. */
const pathSegments = (name: string) => name.split('.')

/** Regroupe les lignes sous leurs `level` premiers segments (le dernier segment reste toujours dans la ligne). */
function groupRows(rows: Row[], level: number): { prefix: string; rows: { row: Row; label: string }[] }[] {
  const groups: { prefix: string; rows: { row: Row; label: string }[] }[] = []
  for (const row of rows) {
    const segs = pathSegments(row.name)
    const n = Math.min(level, segs.length - 1)
    const prefix = segs.slice(0, n).join('.')
    const label = segs.slice(n).join('.')
    let g = groups.find((x) => x.prefix === prefix)
    if (!g) groups.push((g = { prefix, rows: [] }))
    g.rows.push({ row, label })
  }
  return groups
}

function Rows({ rows, same, hideSame, level }: { rows: Row[]; same: Row[]; hideSame: boolean; level: number }) {
  const shown = hideSame ? rows : [...rows, ...same].sort((a, b) => a.name.localeCompare(b.name))
  if (shown.length === 0) return null
  const groups = level > 0 ? groupRows(shown, level) : [{ prefix: '', rows: shown.map((row) => ({ row, label: row.name })) }]
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] table-fixed text-left text-xs">
        <colgroup><col className="w-24" /><col className="w-[40%]" /><col /><col /></colgroup>
        <thead className="border-b bg-muted text-muted-foreground">
          <tr><th className="w-24 p-2">Type</th><th className="p-2">Property</th><th className="p-2">Before</th><th className="p-2">After</th></tr>
        </thead>
        <tbody className="font-mono">
          {groups.map((g) => (
            <Fragment key={g.prefix}>
              {g.prefix && <tr className="border-b bg-muted/40"><th colSpan={4} className="break-all p-2 font-mono font-semibold" scope="colgroup">{g.prefix} <span className="font-sans font-normal text-muted-foreground">({g.rows.length})</span></th></tr>}
              {g.rows.map(({ row: r, label }) => (
                <tr key={r.name} className={`border-b border-l-4 last:border-b-0 align-top ${ROW[r.kind]}`}>
                  <td className="p-2"><span className={`rounded border px-1.5 py-0.5 font-sans ${KIND[r.kind][1]}`}>{KIND[r.kind][0]}</span></td>
                  <td className={`break-all p-2 ${g.prefix ? 'pl-5' : ''}`} title={r.name}>{label}</td>
                  <td className="break-all p-2 text-muted-foreground">{r.before ?? '—'}</td>
                  <td className={`break-all p-2 ${AFTER[r.kind]}`}>{r.after ?? '—'}</td>
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const CHANGE_KIND: Record<string, keyof typeof KIND> = { Create: 'create', Modify: 'modify', Delete: 'delete' }
const NO_DETAIL: Record<string, string> = { NoChange: 'Unchanged', Ignore: 'Ignored' }

/** Avant → après d'une ressource, en ligne de tableau dépliable : propriétés, variables et secrets qui changent. */
export function BeforeAfter({ change, open, onToggle, query = '', hideSame = true, level = 0 }: { change: ResourceChange; open: boolean; onToggle: () => void; query?: string; hideSame?: boolean; level?: number }) {
  const all = changeRows(change)
  // Si la recherche ne porte pas sur la ressource elle-même, on ne garde que les lignes qui correspondent.
  const keep = query !== '' && !change.resourceId.toLowerCase().includes(query)
  const f = (rows: Row[]) => (keep ? rows.filter((r) => rowMatches(r, query)) : rows)
  const rows = f(all.rows)
  const same = f(all.same)
  const kind: readonly [string, string] = NO_DETAIL[change.changeType] ? [NO_DETAIL[change.changeType], KIND.same[1]] : KIND[CHANGE_KIND[change.changeType] ?? 'same']
  const count = rows.length
  const info = [count > 0 && `${count} ${count > 1 ? 'changes' : 'change'}`, hideSame && same.length > 0 && `${same.length} unchanged hidden`].filter(Boolean).join(' · ')
  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer border-b hover:bg-muted/50">
        <td className="w-8 py-2.5 pl-3">
          <button type="button" onClick={(e) => { e.stopPropagation(); onToggle() }} aria-expanded={open} aria-label={open ? 'Collapse' : 'Expand'}
            className="flex items-center rounded">
            <ChevronRight className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-90' : ''}`} />
          </button>
        </td>
        <td className="px-2 py-2.5">
          <span className="flex items-center gap-2">
            <ResourceIcon type={resourceType(change.resourceId)} className="size-4 shrink-0" />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{resourceName(change.resourceId)}</span>
              {change.address && <span className="block truncate text-xs text-muted-foreground" title={change.address}>{change.address}</span>}
              <span className="block truncate text-xs text-muted-foreground md:hidden">{[resourceType(change.resourceId), info].filter(Boolean).join(" · ")}</span>
            </span>
          </span>
        </td>
        <td className="truncate px-2 py-2.5 text-xs text-muted-foreground max-md:invisible max-md:w-0 max-md:overflow-hidden max-md:!p-0">{resourceType(change.resourceId)}</td>
        <td className="px-2 py-2.5 text-xs text-muted-foreground max-md:invisible max-md:w-0 max-md:overflow-hidden max-md:!p-0">{info}</td>
        <td className="py-2.5 pl-2 pr-3 text-right"><span className={`rounded border px-1.5 py-0.5 text-xs ${kind[1]}`}>{kind[0]}</span></td>
      </tr>
      {open && (
        <tr className="border-b bg-muted/20 last:border-b-0">
          <td colSpan={5} className="p-0">
            <div className="w-0 min-w-full border-t">
              <Rows rows={rows} same={same} hideSame={hideSame} level={level} />
              {count === 0 && <p className="px-3 py-2 text-xs text-muted-foreground">{NO_DETAIL[change.changeType] ? `Resource ${NO_DETAIL[change.changeType].toLowerCase()} by the what-if.` : 'No property to show for this resource.'}</p>}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
