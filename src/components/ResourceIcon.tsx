import { Box } from 'lucide-react'
import containerApps from '@/assets/azure/Icons/other/02884-icon-service-Worker-Container-App.svg'
import containerAppsEnvironments from '@/assets/azure/Icons/other/02989-icon-service-Container-Apps-Environments.svg'
import managedIdentities from '@/assets/azure/Icons/identity/10227-icon-service-Managed-Identities.svg'
import keyVaults from '@/assets/azure/Icons/security/10245-icon-service-Key-Vaults.svg'
import storageAccounts from '@/assets/azure/Icons/storage/10086-icon-service-Storage-Accounts.svg'
import containerRegistries from '@/assets/azure/Icons/containers/10105-icon-service-Container-Registries.svg'
import logAnalytics from '@/assets/azure/Icons/monitor/00009-icon-service-Log-Analytics-Workspaces.svg'
import appInsights from '@/assets/azure/Icons/monitor/00012-icon-service-Application-Insights.svg'
import virtualNetworks from '@/assets/azure/Icons/networking/10061-icon-service-Virtual-Networks.svg'
import privateEndpoints from '@/assets/azure/Icons/other/02579-icon-service-Private-Endpoints.svg'
import networkInterfaces from '@/assets/azure/Icons/networking/10080-icon-service-Network-Interfaces.svg'
import appServices from '@/assets/azure/Icons/web/10035-icon-service-App-Services.svg'
import frontDoor from '@/assets/azure/Icons/networking/10073-icon-service-Front-Door-and-CDN-Profiles.svg'
import dnsZones from '@/assets/azure/Icons/networking/10064-icon-service-DNS-Zones.svg'
import roleAssignments from '@/assets/azure/Icons/identity/10340-icon-service-Entra-Identity-Roles-and-Administrators.svg'

// Icônes Azure officielles (src/assets/azure/Icons, Microsoft Azure Public Service Icons, même arborescence que le pack) par type de ressource,
// type en minuscules ; Box (lucide) pour un type inconnu.
const ICONS: [RegExp, string][] = [
  [/containerapps$/, containerApps],
  [/managedenvironments$/, containerAppsEnvironments],
  [/userassignedidentities$/, managedIdentities],
  [/vaults(\/secrets)?$/, keyVaults],
  [/storageaccounts/, storageAccounts],
  [/registries$/, containerRegistries],
  [/workspaces$/, logAnalytics],
  [/components$|insights/, appInsights],
  [/roleassignments$/, roleAssignments],
  [/virtualnetworks/, virtualNetworks],
  [/privateendpoints/, privateEndpoints],
  [/networkinterfaces/, networkInterfaces],
  [/sites$/, appServices],
  [/frontdoor/, frontDoor],
  [/dnszones/, dnsZones],
]

export function ResourceIcon({ type, className }: { type: string; className?: string }) {
  const src = ICONS.find(([re]) => re.test(type.toLowerCase()))?.[1]
  return src ? <img src={src} alt="" className={className} /> : <Box className={className} aria-hidden />
}
