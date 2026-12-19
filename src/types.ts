// Rapport affiché par le site : le JSON d'un what-if (`az deployment group what-if -o json`), valeurs sensibles masquées.
import type { ResourceChange } from '@/lib/whatif'

export interface WhatIfReport {
  status?: string
  changes: ResourceChange[]
}
