import { gitlabRequest } from '@/lib/gitlab'
import { isTerraformPlan, isTerraformPlans, planToChanges } from '@/lib/terraform'
import type { WhatIfReport } from '@/types'

/** Vérifie la forme minimale d'un rapport (what-if Azure ou plan Terraform en JSON) et le renvoie, sinon lève une erreur lisible. */
export function parseReport(text: string): WhatIfReport {
  let v: unknown
  try { v = JSON.parse(text) } catch { throw new Error('invalid JSON') }
  if (isTerraformPlan(v)) return { changes: planToChanges(v) }
  if (isTerraformPlans(v)) return { changes: v.flatMap(planToChanges) }
  const r = v as Partial<WhatIfReport> | null
  if (!r || typeof r !== 'object' || !Array.isArray(r.changes)) throw new Error('unexpected format: missing "changes" (what-if) or "resource_changes" (Terraform plan) field')
  return r as WhatIfReport
}

/** Exemple embarqué (sample/whatif.json), chargé à la demande. */
export async function loadSample(): Promise<WhatIfReport> {
  return parseReport(JSON.stringify((await import('../../sample/whatif.json')).default))
}

/** Exemple de plan Terraform embarqué (sample/terraform-plan.json), chargé à la demande. */
export async function loadTerraformSample(): Promise<WhatIfReport> {
  return parseReport(JSON.stringify((await import('../../sample/terraform-plan.json')).default))
}

/** Exemple de plan Terraform AWS embarqué (sample/terraform-plan-aws.json), chargé à la demande. */
export async function loadAwsSample(): Promise<WhatIfReport> {
  return parseReport(JSON.stringify((await import('../../sample/terraform-plan-aws.json')).default))
}

/** Rapport servi avec le site (data/whatif.json), à défaut l'exemple embarqué. */
export async function loadReport(): Promise<{ report: WhatIfReport; sample: boolean }> {
  try {
    const r = await fetch('./data/whatif.json', { cache: 'no-cache' })
    if (!r.ok) throw new Error(String(r.status))
    return { report: parseReport(await r.text()), sample: false }
  } catch {
    return { report: await loadSample(), sample: true }
  }
}

/** Rapport à une URL web (le serveur doit autoriser le CORS ; le jeton GitLab n'est joint que pour le GitLab configuré). */
export async function loadReportFromUrl(url: string): Promise<WhatIfReport> {
  if (!/^https?:\/\//i.test(url)) throw new Error('only http(s) links are supported')
  const req = gitlabRequest(url)
  let r: Response
  try { r = await fetch(req.url, { cache: 'no-cache', headers: req.headers }) } catch { throw new Error('link unreachable (network or CORS)') }
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`.trim())
  return parseReport(await r.text())
}
