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
import awsEc2 from '@/assets/aws/Icons/Compute/EC2.svg'
import awsLambda from '@/assets/aws/Icons/Compute/Lambda.svg'
import awsS3 from '@/assets/aws/Icons/Storage/Simple-Storage-Service.svg'
import awsEbs from '@/assets/aws/Icons/Storage/Elastic-Block-Store.svg'
import awsEfs from '@/assets/aws/Icons/Storage/EFS.svg'
import awsRds from '@/assets/aws/Icons/Database/RDS.svg'
import awsDynamoDb from '@/assets/aws/Icons/Database/DynamoDB.svg'
import awsElastiCache from '@/assets/aws/Icons/Database/ElastiCache.svg'
import awsVpc from '@/assets/aws/Icons/Networking-Content-Delivery/Virtual-Private-Cloud.svg'
import awsElb from '@/assets/aws/Icons/Networking-Content-Delivery/Elastic-Load-Balancing.svg'
import awsCloudFront from '@/assets/aws/Icons/Networking-Content-Delivery/CloudFront.svg'
import awsRoute53 from '@/assets/aws/Icons/Networking-Content-Delivery/Route-53.svg'
import awsIam from '@/assets/aws/Icons/Security-Identity-Compliance/Identity-and-Access-Management.svg'
import awsKms from '@/assets/aws/Icons/Security-Identity-Compliance/Key-Management-Service.svg'
import awsSecretsManager from '@/assets/aws/Icons/Security-Identity-Compliance/Secrets-Manager.svg'
import awsCloudWatch from '@/assets/aws/Icons/Management-Governance/CloudWatch.svg'
import awsEcs from '@/assets/aws/Icons/Containers/Elastic-Container-Service.svg'
import awsEcr from '@/assets/aws/Icons/Containers/Elastic-Container-Registry.svg'
import awsEks from '@/assets/aws/Icons/Containers/Elastic-Kubernetes-Service.svg'

// Icônes AWS (src/assets/aws/Icons, pack IcePanel, même arborescence que le pack) pour les types Terraform aws_*.
// Icônes Azure officielles (src/assets/azure/Icons, Microsoft Azure Public Service Icons, même arborescence que le pack) par type de ressource,
// type en minuscules ; Box (lucide) pour un type inconnu.
const ICONS: [RegExp, string][] = [
  [/^aws_(instance|launch_template|autoscaling_group)/, awsEc2],
  [/^aws_lambda/, awsLambda],
  [/^aws_s3/, awsS3],
  [/^aws_ebs/, awsEbs],
  [/^aws_efs/, awsEfs],
  [/^aws_(db_|rds_)/, awsRds],
  [/^aws_dynamodb/, awsDynamoDb],
  [/^aws_elasticache/, awsElastiCache],
  [/^aws_(vpc|subnet|security_group|route_table|internet_gateway|nat_gateway)/, awsVpc],
  [/^aws_(lb|alb|elb)/, awsElb],
  [/^aws_cloudfront/, awsCloudFront],
  [/^aws_route53/, awsRoute53],
  [/^aws_iam/, awsIam],
  [/^aws_kms/, awsKms],
  [/^aws_secretsmanager/, awsSecretsManager],
  [/^aws_cloudwatch/, awsCloudWatch],
  [/^aws_ecs/, awsEcs],
  [/^aws_ecr/, awsEcr],
  [/^aws_eks/, awsEks],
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
