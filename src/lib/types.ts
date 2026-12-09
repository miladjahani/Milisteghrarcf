export interface CFToken {
  id: string
  name: string
  token: string
  status: 'active' | 'inactive'
  last_used_at: string | null
  created_at: string
}

export interface Deployment {
  id: string
  name: string
  worker_code: string
  config: Record<string, unknown>
  status: 'pending' | 'deploying' | 'deployed' | 'failed'
  logs?: string | null
  worker_url: string | null
  route: string | null
  error_message: string | null
  uuid: string | null
  custom_path: string | null
  custom_domain: string | null
  kv_namespace_id: string | null
  panel_url: string | null
  /** Ready-to-use subscription link for this source (empty when it has none). */
  sub_url: string | null
  /** Worker source catalog id this deployment was built from. */
  worker_source?: string | null
  method: 'workers' | 'pages'
  cf_account_id: string | null
  created_at: string
  updated_at: string
}

export interface BotUser {
  id: string
  telegram_id: string
  username: string | null
  first_name: string | null
  last_name: string | null
  is_active: boolean
  is_admin: boolean
  created_at: string
  last_activity: string | null
  tenant_user_id?: string | null
  access_token?: string | null
  deployments_count?: number
  deployed_count?: number
  tokens_count?: number
  max_deployments?: number
}

export interface ActivityLog {
  id: string
  action: string
  entity_type: string
  entity_name: string | null
  details: Record<string, unknown> | null
  created_at: string
}

export interface BotConfig {
  id: string
  bot_token: string
  bot_username: string | null
  webhook_url: string | null
  is_active: boolean
  welcome_message: string
  /** Legacy column from the owner-claim flow; the public bot does not use it. */
  chat_id: string | null
  /** Legacy column from the owner-claim flow; the public bot does not use it. */
  claim_code: string | null
  created_at: string
  updated_at: string
}

export interface OptimizerJob {
  id: string
  name: string
  status: 'pending' | 'running' | 'done' | 'failed'
  nodes_total: number
  nodes_alive: number
  sub_token: string
  error_message: string | null
  result_nodes?: OptimizerNode[]
  created_at: string
  updated_at: string
}

export interface OptimizerNode {
  name: string
  proto: string
  host: string
  port: number
  latencyMs: number
}

export interface SubGroup {
  id: string
  name: string
  deployment_ids: string[]
  sub_token: string
  ips?: PreferredIP[]
  proxies?: ProxySpec[]
  inject?: boolean
  format?: string
  extra_links?: string[]
  created_at: string
}

export interface AdminUser {
  id: string
  email: string
  role: 'admin' | 'user'
  max_deployments: number
  deployments: number
  deployed_count?: number
  failed_count?: number
  tokens_count?: number
  telegram_id?: string | null
  telegram_username?: string | null
  telegram_first_name?: string | null
  created_at: string
}

export interface ScanResultItem {
  ip: string
  port?: number
  latencyMs: number | null
  status: 'ok' | 'timeout' | 'error'
  region?: string
  source?: string
}

export interface PreferredIP { ip: string; port?: number }

export interface ProxySpec {
  type: 'http' | 'socks5'
  server: string
  port: number
  username?: string
  password?: string
}

export interface InjectedSub {
  id: string
  name: string
  ips: PreferredIP[]
  proxies: ProxySpec[]
  sub_token: string
  created_at: string
  /** ECH applied to every TLS node of this sub. */
  ech: { enabled: boolean; sni: string; dns: string }
  /** TLS fragmentation / cipher masking applied to this sub. */
  fragment: { enabled: boolean; fm?: string; cs?: string; preset?: string }
}

export interface CountryLocationConfig {
  location: string
  proxy: string
}

export interface MemberSettings {
  countries: string[]
  country_locations?: Record<string, CountryLocationConfig[]>
  custom_ips: string[]
  transport: '' | 'ws' | 'grpc' | 'httpupgrade'
  fragment: boolean
  fragment_preset?: string
  fragment_config: { packets?: string; length?: string; interval?: string; fm?: string; cs?: string }
  fingerprint?: string
  custom_sni?: string
  custom_host?: string
  bypass_sanctions: boolean
  sanctions_mode?: '' | 'sni' | 'warp'
  ip_rotation_minutes?: number
  proxyip?: string
  chain_proxy?: string
  ech?: boolean
  ech_sni?: string
  ech_dns?: string
  ed_0rtt?: boolean
  random_path?: boolean
  fragment_client?: string
  max_nodes_per_location?: number
}

export interface WorkerMember {
  id: string
  deployment_id: string
  name: string
  token: string
  enabled: boolean
  expires_at: string | null
  quota_bytes: number | null
  used_bytes: number
  used_gb: number
  quota_gb: number | null
  used_requests: number
  request_quota: number | null
  ip_limit: number | null
  active_devices: number
  start_on_connect?: boolean
  activated_at?: string | null
  reset_period_days?: number | null
  last_reset_at?: string | null
  usage_updated_at: string | null
  settings: MemberSettings
  created_at: string
}

// ── Hosted panel (the dedicated catalog panel) ──────────────────────────────

