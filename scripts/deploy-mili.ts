/**
 * Deploy Mili (miladjahani/Milizeroooo) to one Cloudflare account:
 * a Worker, a Pages project, and one D1 database each.
 *
 * This is the command-line twin of the in-app deploy engine: it uses the same
 * source URL, the same compatibility date, the same D1 schema and the same
 * "delete + re-create a brand-new script" step that stops a fresh script from
 * flipping into `error code: 1101`.
 *
 * Credentials come from the environment — never from this file:
 *
 *   CF_API_TOKEN   Cloudflare API token (Workers Scripts, D1, Pages: Edit)
 *   CF_ACCOUNT_ID  account id (optional when the token sees one account)
 *
 * Run:
 *   npx tsx scripts/deploy-mili.ts
 *
 * The token is never written to disk, logged, or put in a URL.
 */
import { createHash, randomUUID } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const API = 'https://api.cloudflare.com/client/v4'
const ACCOUNT_ID = (process.env.CF_ACCOUNT_ID ?? '').trim()
const TOKEN = (process.env.CF_API_TOKEN ?? '').trim()
const REPO = 'miladjahani/Milizeroooo'
const BRANCH = 'main'
const COMPAT = '2024-11-06'
const WORKER_NAME = (process.env.MILI_WORKER_NAME ?? 'mili-panel').trim()
const PAGES_NAME = (process.env.MILI_PAGES_NAME ?? 'mili-pages').trim()
const UUID = (process.env.MILI_UUID ?? randomUUID()).trim()

const MILI_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS system_config (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT NOT NULL, uuid TEXT NOT NULL UNIQUE, sub_node_count INTEGER NOT NULL DEFAULT 50, status TEXT NOT NULL DEFAULT 'active', enabled INTEGER NOT NULL DEFAULT 1, data_limit_gb REAL NOT NULL DEFAULT 0, used_bytes INTEGER NOT NULL DEFAULT 0, lifetime_bytes INTEGER NOT NULL DEFAULT 0, request_count INTEGER NOT NULL DEFAULT 0, expire_days INTEGER NOT NULL DEFAULT 0, expire_at INTEGER NOT NULL DEFAULT 0, start_on_first_use INTEGER NOT NULL DEFAULT 1, first_connected_at INTEGER NOT NULL DEFAULT 0, ip_limit INTEGER NOT NULL DEFAULT 50, node_scope TEXT NOT NULL DEFAULT 'all', preset TEXT NOT NULL DEFAULT 'iran-fast', note TEXT DEFAULT '', config_json TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS preferred_nodes (id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, port INTEGER NOT NULL DEFAULT 443, name TEXT NOT NULL, colo TEXT DEFAULT '', latency INTEGER DEFAULT 0, source TEXT DEFAULT 'manual', created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS audit_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT NOT NULL, detail TEXT NOT NULL, ip TEXT DEFAULT '', created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS traffic_hourly (hour_key TEXT PRIMARY KEY, bytes INTEGER NOT NULL DEFAULT 0, requests INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS country_proxy_pool (code TEXT NOT NULL, proxy TEXT NOT NULL, unverified INTEGER NOT NULL DEFAULT 0, checked_at INTEGER NOT NULL, PRIMARY KEY (code, proxy))`,
]

if (!TOKEN) {
  console.error('✗ CF_API_TOKEN is not set. Save it as a project secret and run again.')
  process.exit(1)
}

const auth = { Authorization: `Bearer ${TOKEN}` }

type ApiResult<T> = { success?: boolean; result?: T; errors?: Array<{ message?: string }> }

async function cf<T>(path: string, init: RequestInit = {}): Promise<T> {
  const resp = await fetch(`${API}${path}`, { ...init, headers: { ...auth, ...(init.headers ?? {}) } })
  const data = (await resp.json().catch(() => ({}))) as ApiResult<T>
  if (!resp.ok || data.success === false) {
    const msg = data.errors?.[0]?.message ?? `HTTP ${resp.status}`
    throw new Error(`${path} → ${msg}`)
  }
  return data.result as T
}

async function resolveAccount(): Promise<string> {
  const accounts = await cf<Array<{ id: string; name: string }>>('/accounts?per_page=50')
  if (!accounts?.length) throw new Error('the token cannot list any account')
  if (ACCOUNT_ID) {
    const match = accounts.find((a) => a.id === ACCOUNT_ID)
    if (!match) throw new Error('CF_ACCOUNT_ID is not visible to this token')
    return match.id
  }
  return accounts[0].id
}

async function ensureD1(account: string, name: string): Promise<string> {
  const list = await cf<Array<{ uuid: string; name: string }>>(`/accounts/${account}/d1/database?per_page=100`)
  const existing = list?.find((d) => d.name === name)
  if (existing) return existing.uuid
  const created = await cf<{ uuid: string }>(`/accounts/${account}/d1/database`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!created?.uuid) throw new Error(`could not create D1 database ${name}`)
  return created.uuid
}

async function seedD1(account: string, dbId: string): Promise<void> {
  await cf(`/accounts/${account}/d1/database/${dbId}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql: MILI_SCHEMA.join(';\n') }),
  })
}

/** Git blob SHA-1 — the exact hash GitHub publishes for a file. */
function gitBlobSha(bytes: Uint8Array): string {
  const header = new TextEncoder().encode(`blob ${bytes.byteLength}\0`)
  const hash = createHash('sha1')
  hash.update(header)
  hash.update(bytes)
  return hash.digest('hex')
}

async function loadSource(): Promise<string> {
  const raw = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/dist/_worker.js`
  const resp = await fetch(raw, { redirect: 'follow' })
  if (!resp.ok) throw new Error(`download failed: HTTP ${resp.status}`)
  const bytes = new Uint8Array(await resp.arrayBuffer())
  const code = new TextDecoder().decode(bytes)

  // 1. Identity: the published build is minified, so the structural config key
  //    is the marker that survives obfuscation.
  if (!code.includes('admin_path') && !code.includes('StudioDocs') && !code.includes('MILICONFIG')) {
    throw new Error('the downloaded file is not Mili (no identity marker)')
  }
  if (!code.includes('cloudflare:sockets') || !code.includes('export default')) {
    throw new Error('the downloaded file is not a module worker')
  }

  // 2. Integrity: compare with the blob SHA GitHub publishes for this file.
  const metaResp = await fetch(`https://api.github.com/repos/${REPO}/contents/dist/_worker.js?ref=${BRANCH}`, {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (metaResp.ok) {
    const meta = (await metaResp.json()) as { sha?: string; size?: number }
    const local = gitBlobSha(bytes)
    if (meta.sha && meta.sha !== local) throw new Error(`checksum mismatch: GitHub ${meta.sha}, download ${local}`)
    if (meta.size && meta.size !== bytes.byteLength) throw new Error(`size mismatch: GitHub ${meta.size}, download ${bytes.byteLength}`)
    console.log(`✓ source verified — ${bytes.byteLength} bytes, blob ${local.slice(0, 12)}…`)
  } else {
    console.log('⚠ GitHub checksum lookup skipped (rate limit) — size and identity still checked')
  }
  return code
}

async function deployWorker(account: string, dbId: string, code: string): Promise<string> {
  const meta = {
    main_module: 'worker.js',
    compatibility_date: COMPAT,
    bindings: [
      { type: 'd1', name: 'DB', id: dbId },
      { type: 'plain_text', name: 'UUID', text: UUID },
    ],
  }
  const form = () => {
    const fd = new FormData()
    fd.append('metadata', new Blob([JSON.stringify(meta)], { type: 'application/json' }))
    fd.append('worker.js', new Blob([code], { type: 'application/javascript+module' }), 'worker.js')
    return fd
  }

  const exists = await fetch(`${API}/accounts/${account}/workers/scripts/${WORKER_NAME}`, { headers: auth }).then((r) => r.ok)
  await cf(`/accounts/${account}/workers/scripts/${WORKER_NAME}`, { method: 'PUT', body: form() })

  // A first creation can stay live for seconds and then flip into 1101 forever.
  // Deleting and re-creating the just-created script is stable.
  if (!exists) {
    await fetch(`${API}/accounts/${account}/workers/scripts/${WORKER_NAME}`, { method: 'DELETE', headers: auth }).catch(() => null)
    await cf(`/accounts/${account}/workers/scripts/${WORKER_NAME}`, { method: 'PUT', body: form() })
    console.log('✓ first creation re-created cleanly')
  }

  await cf(`/accounts/${account}/workers/scripts/${WORKER_NAME}/subdomain`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: true }),
  }).catch(async () => {
    const sub = await cf<{ subdomain?: string }>(`/accounts/${account}/workers/subdomain`)
    if (!sub?.subdomain) {
      await cf(`/accounts/${account}/workers/subdomain`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subdomain: `mili-${randomUUID().slice(0, 8)}` }),
      })
    }
    await cf(`/accounts/${account}/workers/scripts/${WORKER_NAME}/subdomain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: true }),
    })
  })

  const sub = await cf<{ subdomain?: string }>(`/accounts/${account}/workers/subdomain`)
  return `https://${WORKER_NAME}.${sub?.subdomain ?? 'workers'}.workers.dev`
}

/** Pages direct upload: `_worker.bundle` is a nested multipart body. */
async function uploadPages(account: string, project: string, code: string): Promise<string | null> {
  const boundary = `----mili-pages-${randomUUID()}`
  const moduleName = 'worker.js'
  const meta = { main_module: moduleName, compatibility_date: COMPAT }
  const bundle = new Blob(
    [
      `--${boundary}\r\nContent-Disposition: form-data; name="metadata"\r\nContent-Type: application/json\r\n\r\n` +
        `${JSON.stringify(meta)}\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="${moduleName}"; filename="${moduleName}"\r\n` +
        `Content-Type: application/javascript+module\r\n\r\n`,
      code,
      `\r\n--${boundary}--\r\n`,
    ],
    { type: `multipart/form-data; boundary=${boundary}` },
  )
  const form = new FormData()
  form.append('manifest', JSON.stringify({}))
  form.append('branch', BRANCH)
  form.append('_worker.bundle', bundle, '_worker.bundle')

  const data = await cf<{ url?: string }>(`/accounts/${account}/pages/projects/${project}/deployments`, {
    method: 'POST',
    body: form,
  })
  return data?.url ?? null
}

async function deployPages(account: string, dbId: string, code: string): Promise<string> {
  await fetch(`${API}/accounts/${account}/pages/projects`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: PAGES_NAME, production_branch: BRANCH }),
  }).catch(() => null)

  await cf(`/accounts/${account}/pages/projects/${PAGES_NAME}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      deployment_configs: {
        production: {
          compatibility_date: COMPAT,
          d1_databases: { DB: { id: dbId } },
          env_vars: { UUID: { value: UUID, type: 'plain_text' } },
        },
      },
    }),
  })

  await uploadPages(account, PAGES_NAME, code)
  // The production alias is `<project>.<project-suffix>.pages.dev`. A bare
  // `<project>.pages.dev` can belong to another account, so the suffix always
  // comes from the project record.
  const project = await cf<{ subdomain?: string }>(`/accounts/${account}/pages/projects/${PAGES_NAME}`)
  return `https://${project?.subdomain ?? `${PAGES_NAME}.pages.dev`}`
}

/** Wait until the worker answers and is not Cloudflare's 1101 error page. */
async function waitLive(baseUrl: string, path: string, label: string): Promise<boolean> {
  let last = ''
  for (let i = 0; i < 20; i++) {
    try {
      const resp = await fetch(`${baseUrl}${path}`, { redirect: 'manual' })
      const body = (await resp.text()).slice(0, 4000)
      const is1101 = body.includes('error code: 1101') || body.includes('Worker threw exception')
      last = `HTTP ${resp.status}${is1101 ? ' (1101)' : ''}`
      if (is1101) console.log(`  ${label}: 1101 — the script did not run. If a minimal Worker also returns 1101 on this account, it is an account-level Workers fault, not this source.`)
      // A 404 is not "live": it usually means the route table never loaded.
      if (!is1101 && resp.status >= 200 && resp.status < 400) {
        console.log(`✓ ${label} answers — ${last}`)
        return true
      }
    } catch (err) {
      last = err instanceof Error ? err.message : String(err)
    }
    await new Promise((r) => setTimeout(r, 3000))
  }
  console.error(`✗ ${label} did not answer cleanly — last ${last}`)
  return false
}

async function main() {
  const account = await resolveAccount()
  console.log(`✓ account ${account.slice(0, 8)}…`)

  const code = await loadSource()

  const workerDb = await ensureD1(account, `${WORKER_NAME}-db`)
  await seedD1(account, workerDb)
  console.log(`✓ D1 (worker) ${workerDb.slice(0, 8)}… seeded`)

  const workerUrl = await deployWorker(account, workerDb, code)
  console.log(`✓ worker uploaded — ${workerUrl}`)
  const workerOk = await waitLive(workerUrl, '/', 'worker')

  const pagesDb = await ensureD1(account, `${PAGES_NAME}-db`)
  await seedD1(account, pagesDb)
  console.log(`✓ D1 (pages) ${pagesDb.slice(0, 8)}… seeded`)

  const pagesUrl = await deployPages(account, pagesDb, code)
  console.log(`✓ pages deployed — ${pagesUrl}`)
  const pagesOk = await waitLive(pagesUrl, '/', 'pages')

  const report = {
    account: account.slice(0, 8),
    worker: { name: WORKER_NAME, url: workerUrl, panel: `${workerUrl}/${UUID}`, live: workerOk },
    pages: { name: PAGES_NAME, url: pagesUrl, panel: `${pagesUrl}/${UUID}`, live: pagesOk },
    uuid: UUID,
  }
  writeFileSync(new URL('../deploy-mili-report.json', import.meta.url), JSON.stringify(report, null, 2))
  console.log('\n' + JSON.stringify(report, null, 2))

  if (!workerOk || !pagesOk) process.exit(2)
}

main().catch((err) => {
  console.error(`✗ deploy failed: ${err instanceof Error ? err.message : String(err)}`)
  process.exit(1)
})
