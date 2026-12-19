// Plan Terraform (`terraform show -json plan.tfplan`, ou `terragrunt show -json`) converti au format du what-if Azure,
// pour que le reste du site (tableau, filtres, recherche) n'ait qu'un seul format à lire.
import type { Delta, ResourceChange } from '@/lib/whatif'

type Json = Record<string, unknown>

interface TfChange {
  address: string
  mode?: string
  type: string
  name?: string
  change: {
    actions: string[]
    before?: unknown
    after?: unknown
    after_unknown?: unknown
    before_sensitive?: unknown
    after_sensitive?: unknown
    replace_paths?: unknown[][]
  }
}
export interface TfPlan { format_version?: string; terraform_version?: string; resource_changes: TfChange[] }

const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v)

export const isTerraformPlan = (v: unknown): v is TfPlan => isObj(v) && Array.isArray(v.resource_changes)
/** Sortie de `terragrunt run --all show -json` : une liste de plans, fusionnée en un seul. */
export const isTerraformPlans = (v: unknown): v is TfPlan[] => Array.isArray(v) && v.length > 0 && v.every(isTerraformPlan)

const UNKNOWN = '(known after apply)'
const SENSITIVE = '(sensitive)'
const SENSITIVE_CHANGED = '(sensitive, changed)'

/**
 * Valeur à afficher : les valeurs sensibles sont masquées, les valeurs inconnues avant l'application signalées.
 * `other` est la valeur de l'autre côté (avant pour l'après) : une valeur sensible qui a changé reste visible comme telle.
 */
function mask(value: unknown, unknown_: unknown, sensitive: unknown, other?: unknown): unknown {
  if (sensitive === true) return other !== undefined && JSON.stringify(other) !== JSON.stringify(value) ? SENSITIVE_CHANGED : SENSITIVE
  if (unknown_ === true) return UNKNOWN
  if (Array.isArray(value) || Array.isArray(unknown_)) {
    const n = Math.max(Array.isArray(value) ? value.length : 0, Array.isArray(unknown_) ? unknown_.length : 0)
    const at = (a: unknown, i: number) => (Array.isArray(a) ? (a as unknown[])[i] : undefined)
    return Array.from({ length: n }, (_, i) => mask(at(value, i), at(unknown_, i), at(sensitive, i), at(other, i)))
  }
  if (isObj(value) || isObj(unknown_)) {
    const v = isObj(value) ? value : {}
    const u = isObj(unknown_) ? unknown_ : {}
    const s = isObj(sensitive) ? sensitive : {}
    const o = isObj(other) ? other : {}
    return Object.fromEntries([...new Set([...Object.keys(v), ...Object.keys(u)])].map((k) => [k, mask(v[k], u[k], s[k], o[k])]))
  }
  return value
}

/** Retire les valeurs nulles et les conteneurs vides (Terraform renseigne tous les attributs du schéma). */
function clean(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(clean)
  if (isObj(v)) {
    const out: Json = {}
    for (const [k, x] of Object.entries(v)) {
      const c = clean(x)
      if (c === null || c === undefined || (isObj(c) && Object.keys(c).length === 0)) continue
      out[k] = c
    }
    return out
  }
  return v
}

const parseJson = (v: unknown) => { if (typeof v !== 'string') return v; try { return JSON.parse(v) } catch { return v } }

/**
 * Forme d'une ressource. Pour `azapi_resource`, on reproduit celle d'une ressource ARM (location, tags, identity, properties…),
 * ce qui permet de lire variables d'environnement et secrets comme dans un what-if ; `sensitive_body` n'est jamais affiché.
 */
function shape(type: string, v: Json | undefined): Json | undefined {
  if (!v) return undefined
  if (type !== 'azapi_resource') return v
  const ids = Array.isArray((v.identity as Json | undefined)?.identity_ids) ? ((v.identity as Json).identity_ids as string[]) : undefined
  const identity = isObj(v.identity)
    ? { type: v.identity.type, ...(ids ? { userAssignedIdentities: Object.fromEntries(ids.map((i) => [i, {}])) } : {}) }
    : undefined
  return { location: v.location, tags: v.tags, identity, ...(isObj(parseJson(v.body)) ? (parseJson(v.body) as Json) : {}) }
}

const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Écarts entre deux valeurs, au format `delta` du what-if (chemins en enfants, une feuille par attribut qui change). */
export function diffValues(before: unknown, after: unknown): Delta[] {
  const out: Delta[] = []
  const add = (path: string, b: unknown, a: unknown) => {
    if (eq(b, a)) return
    const bothObj = (isObj(b) || b === undefined) && (isObj(a) || a === undefined)
    const bothArr = (Array.isArray(b) || b === undefined) && (Array.isArray(a) || a === undefined)
    if ((bothObj && (isObj(b) || isObj(a))) || (bothArr && (Array.isArray(b) || Array.isArray(a)))) {
      const children = diffValues(b, a)
      if (children.length) out.push({ path, propertyChangeType: 'Modify', children })
      return
    }
    out.push({
      path,
      propertyChangeType: b === undefined ? 'Create' : a === undefined ? 'Delete' : 'Modify',
      ...(b !== undefined ? { before: b } : {}),
      ...(a !== undefined ? { after: a } : {}),
    })
  }
  if (Array.isArray(before) || Array.isArray(after)) {
    const b = (Array.isArray(before) ? before : []) as unknown[]
    const a = (Array.isArray(after) ? after : []) as unknown[]
    for (let i = 0; i < Math.max(a.length, b.length); i++) add(String(i), b[i], a[i])
  } else {
    const b = (isObj(before) ? before : {}) as Json
    const a = (isObj(after) ? after : {}) as Json
    for (const k of [...new Set([...Object.keys(b), ...Object.keys(a)])].sort()) add(k, b[k], a[k])
  }
  return out
}

// Type Terraform (azurerm) → type de ressource Azure, pour l'icône et la colonne Type ; les autres types restent tels quels.
const AZURE_TYPES: Record<string, string> = {
  azurerm_container_app: 'Microsoft.App/containerApps',
  azurerm_container_app_environment: 'Microsoft.App/managedEnvironments',
  azurerm_user_assigned_identity: 'Microsoft.ManagedIdentity/userAssignedIdentities',
  azurerm_key_vault: 'Microsoft.KeyVault/vaults',
  azurerm_key_vault_secret: 'Microsoft.KeyVault/vaults/secrets',
  azurerm_storage_account: 'Microsoft.Storage/storageAccounts',
  azurerm_container_registry: 'Microsoft.ContainerRegistry/registries',
  azurerm_log_analytics_workspace: 'Microsoft.OperationalInsights/workspaces',
  azurerm_application_insights: 'Microsoft.Insights/components',
  azurerm_role_assignment: 'Microsoft.Authorization/roleAssignments',
  azurerm_virtual_network: 'Microsoft.Network/virtualNetworks',
  azurerm_subnet: 'Microsoft.Network/virtualNetworks/subnets',
  azurerm_network_security_group: 'Microsoft.Network/networkSecurityGroups',
  azurerm_private_endpoint: 'Microsoft.Network/privateEndpoints',
  azurerm_private_dns_zone: 'Microsoft.Network/privateDnsZones',
  azurerm_network_interface: 'Microsoft.Network/networkInterfaces',
  azurerm_linux_web_app: 'Microsoft.Web/sites',
  azurerm_redis_cache: 'Microsoft.Cache/redis',
  azurerm_resource_group: 'Microsoft.Resources/resourceGroups',
}

/** Type ARM d'un `azapi_resource` : « Microsoft.App/containerApps@2025-01-01 » → « Microsoft.App/containerApps ». */
const armType = (t: unknown) => (typeof t === 'string' ? t.split('@')[0] : undefined)

/** Identifiant Azure de la ressource : celui du state, sinon calculé pour un azapi à créer, sinon synthétique (type + adresse Terraform). */
function resourceId(c: TfChange, before?: Json, after?: Json): string {
  const known = [before?.id, after?.id].find((i) => typeof i === 'string' && i.startsWith('/'))
  if (known) return known as string
  const address = c.address.replaceAll('/', '-')
  if (c.type === 'azapi_resource') {
    const t = armType(after?.type ?? before?.type)
    const parent = after?.parent_id
    const name = after?.name
    if (t && typeof name === 'string' && typeof parent === 'string' && parent.startsWith('/')) {
      const segs = t.split('/')
      return segs.length === 2 ? `${parent}/providers/${t}/${name}` : `${parent}/${segs[segs.length - 1]}/${name}`
    }
    if (t) return `/providers/${t}/${address}`
  }
  return `/providers/${AZURE_TYPES[c.type] ?? c.type}/${address}`
}

const CHANGE_TYPE = (actions: string[]) =>
  actions.includes('delete') && actions.includes('create') ? 'Modify'
    : actions.includes('create') ? 'Create'
    : actions.includes('delete') ? 'Delete'
    : actions.includes('update') ? 'Modify'
    : actions.includes('read') ? 'Ignore'
    : 'NoChange'

/** Convertit un plan Terraform (JSON) en liste de changements au format du what-if. Les data sources sont ignorées. */
export function planToChanges(plan: TfPlan): ResourceChange[] {
  return plan.resource_changes.filter((c) => c.mode !== 'data' && c.change).map((c) => {
    const { change } = c
    const raw = (v: unknown, unknown_: unknown, sensitive: unknown, other?: unknown) =>
      (v === undefined || v === null ? undefined : (clean(mask(v, unknown_, sensitive, other)) as Json))
    const before = shape(c.type, raw(change.before, undefined, change.before_sensitive))
    // Une valeur sensible n'est comparée à l'avant que si elle existait déjà (sinon : simple création).
    const after = shape(c.type, raw(change.after, change.after_unknown, change.after_sensitive, change.before ?? undefined))
    const changeType = CHANGE_TYPE(change.actions)
    const delta: Delta[] = diffValues(before, after)
    // Remplacement (détruite puis recréée) : signalé en tête, avec les attributs qui l'imposent.
    if (change.actions.includes('delete') && change.actions.includes('create')) {
      const paths = (change.replace_paths ?? []).map((p) => p.join('.')).join(', ')
      delta.unshift({ path: '(replacement)', propertyChangeType: 'Modify', before: 'destroyed', after: paths ? `recreated, forced by ${paths}` : 'recreated' })
    }
    return {
      resourceId: resourceId(c, change.before as Json | undefined, change.after as Json | undefined),
      address: c.address,
      changeType,
      ...(before ? { before } : {}),
      ...(after ? { after } : {}),
      delta: changeType === 'NoChange' ? null : delta,
    }
  })
}
