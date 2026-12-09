/**
 * Cloudflare API-token permissions this app needs, plus the template URL that
 * pre-fills them in the dashboard.
 *
 * The single deployable source is Mili (`miladjahani/Milizeroooo`), which is a
 * D1-only worker panel: the deploy engine uploads one Worker script, creates one
 * D1 database and (for the Pages method) one Pages project, then reads the
 * account's usage through the GraphQL analytics API. Nothing else is touched.
 *
 * So the token carries exactly those permissions and nothing more:
 *
 *   • Workers Scripts  — upload / read back / delete the script, toggle its
 *                        workers.dev subdomain.
 *   • D1               — create the database, run the schema, read it back.
 *   • Cloudflare Pages — create the project and its first deployment.
 *   • Account Settings — list the account so the deploy knows its id.
 *   • Account Analytics— the usage/quota screens (GraphQL).
 *
 * Deliberately absent: Workers KV (Mili is D1-only), R2, Workers Routes, Zone,
 * Zone Settings, DNS, SSL, Cache and API-token management. A wider token is a
 * bigger blast radius for the user's account and a bigger abuse surface for
 * Cloudflare, and this app never used those permissions for Mili.
 *
 * Every key/type pair below is from Cloudflare's template reference
 * (developers.cloudflare.com/fundamentals/api/how-to/account-owned-token-template/):
 * `[{ "key": "permission_name", "type": "read|edit|…" }]`. A key that is not in
 * that table is silently ignored by the dashboard, and `read`/`edit` are two
 * separate groups — so a resource we both list and write is requested twice.
 */

export type CfPermissionType = 'read' | 'edit' | 'revoke' | 'run' | 'purge'

export interface CfPermission {
  /** Permission key from Cloudflare's template reference table. */
  key: string
  type: CfPermissionType
}

/** Name pre-filled in the dashboard's "Token name" field. */
export const CF_TOKEN_NAME = 'Milizeroooo'

export const CF_TOKEN_PERMISSIONS: CfPermission[] = [
  // ── The worker itself ───────────────────────────────────────────────────
  { key: 'workers_scripts', type: 'read' },
  { key: 'workers_scripts', type: 'edit' },
  // ── Its database (Mili stores everything in D1) ─────────────────────────
  { key: 'd1', type: 'read' },
  { key: 'd1', type: 'edit' },
  // ── Pages method ────────────────────────────────────────────────────────
  { key: 'page', type: 'read' },
  { key: 'page', type: 'edit' },
  // ── Account id + usage quota (read-only) ────────────────────────────────
  { key: 'account_settings', type: 'read' },
  { key: 'account_analytics', type: 'read' },
]

/** Human labels for the permission chips shown in the UI. */
const PERMISSION_NAMES: Record<string, string> = {
  workers_scripts: 'Workers Scripts',
  d1: 'D1',
  page: 'Cloudflare Pages',
  account_settings: 'Account Settings',
  account_analytics: 'Account Analytics',
}

const TYPE_LABELS: Record<CfPermissionType, string> = {
  read: 'Read',
  edit: 'Edit',
  revoke: 'Revoke',
  run: 'Run',
  purge: 'Purge',
}

/**
 * The permission list as display strings (`Workers Scripts:Read+Edit`), in
 * the same order as {@link CF_TOKEN_PERMISSIONS}, one entry per key.
 */
export function cfPermissionLabels(): string[] {
  const grouped = new Map<string, CfPermissionType[]>()
  for (const perm of CF_TOKEN_PERMISSIONS) {
    const types = grouped.get(perm.key) ?? []
    types.push(perm.type)
    grouped.set(perm.key, types)
  }
  const labels: string[] = []
  for (const [key, types] of grouped) {
    const name = PERMISSION_NAMES[key] ?? key
    labels.push(`${name}:${types.map((t) => TYPE_LABELS[t]).join('+')}`)
  }
  return labels
}

/** Number of permission groups the template asks Cloudflare for. */
export function cfPermissionKeyCount(): number {
  return new Set(CF_TOKEN_PERMISSIONS.map((p) => p.key)).size
}

/**
 * User-scoped API-token template URL — opens the dashboard's "Create Token" page
 * with every permission above already selected, so a user only has to press
 * "Continue to summary" → "Create Token".
 *
 * `accountId=*` / `zoneId=all` keep the template valid for whichever account the
 * user picks; the app discovers the real account id from the token itself.
 */
export function buildCfTokenUrl(): string {
  const encoded = encodeURIComponent(JSON.stringify(CF_TOKEN_PERMISSIONS))
  return (
    'https://dash.cloudflare.com/profile/api-tokens' +
    `?permissionGroupKeys=${encoded}` +
    '&accountId=*' +
    '&zoneId=all' +
    `&name=${encodeURIComponent(CF_TOKEN_NAME)}`
  )
}
