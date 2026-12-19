// Avant → après d'une ressource, lu dans le what-if (FullResourcePayloads) ; valeurs sensibles déjà masquées.

type Json = Record<string, unknown>

export interface Delta { path?: string; propertyChangeType?: string; before?: unknown; after?: unknown; children?: Delta[] }
export interface ResourceChange { resourceId: string; address?: string; changeType: string; before?: Json; after?: Json; delta?: Delta[] | null }
export interface WhatIf { changes?: ResourceChange[] }

export type Kind = 'create' | 'modify' | 'delete' | 'same'
export interface Row { kind: Kind; name: string; before?: string; after?: string }

const leaf = (v: unknown) =>
  (typeof v === 'string' ? v : Array.isArray(v) ? `[${v.length} items]` : v && typeof v === 'object' ? '{…}' : JSON.stringify(v)).slice(0, 200)

/** Propriétés qui changent (chemin pointé), d'après le delta. */
export function propertyRows(delta: Delta[] | null = [], prefix = ''): Row[] {
  return (delta ?? []).flatMap((d) => {
    const seg = /^\d+$/.test(d.path ?? '') ? `[${d.path}]` : (d.path ?? '')
    const full = !prefix ? seg : seg.startsWith('[') ? prefix + seg : `${prefix}.${seg}`
    if (d.children?.length) return propertyRows(d.children, full)
    const kind = d.propertyChangeType?.toLowerCase()
    if (kind !== 'create' && kind !== 'modify' && kind !== 'delete') return []
    return [{ kind, name: full, before: 'before' in d ? leaf(d.before) : undefined, after: 'after' in d ? leaf(d.after) : undefined }]
  })
}

interface Named { name: string; value?: string; secretRef?: string; keyVaultUrl?: string }
const named = (v: unknown) => Object.fromEntries(((Array.isArray(v) ? v : []) as Named[]).map((x) => [x.name, x]))
const get = (o: Json | undefined, path: string[]): unknown => path.reduce<unknown>((x, k) => (x as Json | undefined)?.[k], o)

/** Compare deux listes d'éléments nommés : `rows` ce qui change, `same` le reste (affiché à la demande). */
function diff(before: unknown, after: unknown, show: (x: Named) => string) {
  const b = named(before), a = named(after)
  const rows: Row[] = []
  const same: Row[] = []
  for (const name of [...new Set([...Object.keys(b), ...Object.keys(a)])].sort()) {
    const x = b[name], y = a[name]
    const kind: Kind | undefined = !x ? 'create' : !y ? 'delete' : show(x) !== show(y) ? 'modify' : undefined
    if (kind) rows.push({ kind, name, before: x && show(x), after: y && show(y) })
    else same.push({ kind: 'same', name, before: show(x), after: show(y) })
  }
  return { rows, same }
}

const envValue = (x: Named) => (x.secretRef ? `secret:${x.secretRef}` : (x.value ?? ''))
const secretValue = (x: Named) =>
  x.keyVaultUrl ? `${x.keyVaultUrl.replace(/^https?:\/\//, '').split('.')[0]} / ${x.keyVaultUrl.replace(/^.*\/secrets\//, '').split('/')[0]}` : '(inline value)'

const env = (c: ResourceChange | Json | undefined) => get(c as Json, ['properties', 'template', 'containers', '0', 'env'])
const secrets = (c: ResourceChange | Json | undefined) => get(c as Json, ['properties', 'configuration', 'secrets'])

export const envChanges = (c: ResourceChange) => diff(env(c.before), env(c.after), envValue)
export const secretChanges = (c: ResourceChange) => diff(secrets(c.before), secrets(c.after), secretValue)
export const resourceName = (id: string) => id.split('/').pop() ?? id
export const resourceType = (id: string) => id.match(/\/providers\/(.+)\/[^/]+$/)?.[1] ?? ''

const prefixed = (prefix: string, rows: Row[]) => rows.map((r) => ({ ...r, name: `${prefix}${r.name}` }))

/** Un seul tableau : propriétés, variables d'environnement et secrets, avec leur chemin complet ; `rows` ce qui change, `same` le reste. */
export function changeRows(c: ResourceChange) {
  const env = envChanges(c)
  const sec = secretChanges(c)
  const props = propertyRows(c.delta).filter((r) => !/containers\[\d+\]\.env|configuration\.secrets/.test(r.name))
  return {
    rows: [...props, ...prefixed('properties.template.containers[0].env.', env.rows), ...prefixed('properties.configuration.secrets.', sec.rows)],
    same: [...prefixed('properties.template.containers[0].env.', env.same), ...prefixed('properties.configuration.secrets.', sec.same)],
  }
}

/** Ligne dont le nom ou une valeur (avant / après) contient `q` (en minuscules). */
export const rowMatches = (r: Row, q: string) => [r.name, r.before, r.after].some((t) => t?.toLowerCase().includes(q))
/** La recherche porte sur la ressource, ses propriétés, ses variables, ses secrets et leurs valeurs. */
export const resourceMatches = (c: ResourceChange, q: string) => {
  if (c.resourceId.toLowerCase().includes(q) || c.address?.toLowerCase().includes(q)) return true
  const { rows, same } = changeRows(c)
  return [...rows, ...same].some((r) => rowMatches(r, q))
}
