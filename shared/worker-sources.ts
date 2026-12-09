/**
 * Cloudflare Worker source catalog — the projects this app can deploy.
 *
 * There is exactly **one** deployable source: Mili (miladjahani/Milizeroooo).
 * The owner removed every other panel and worker source from the bot, the mini
 * app and the site, so this catalog stays intentionally short: it is the single
 * list every picker reads, and a second entry cannot appear anywhere without
 * being added here.
 *
 * LIVENESS RULE: the entry is kept only while its repository is alive;
 * `lastCommit` is the newest upstream commit we saw and `verifiedAt` is the day
 * we checked.
 */

export type WorkerSourceMode = 'auto' | 'wizard'

/** Community a project comes from — shown as a flag in the pickers. */
export type PanelOrigin = 'ir' | 'cn' | 'ru' | 'intl'

export interface WorkerSourceSpec {
  /** Matches the worker_source id used by worker/deploy.ts (auto mode only). */
  id: string
  name: string
  /** GitHub repository in `owner/name` form. */
  repo: string
  url: string
  /** Official deployment page (wizard mode). */
  deployUrl?: string
  origin: PanelOrigin
  mode: WorkerSourceMode
  /** What the source gives you. */
  description: string
  /** Newest upstream commit we verified (YYYY-MM-DD). */
  lastCommit: string
  /** Day this entry was verified against the live repository. */
  verifiedAt: string
}

/** The only source this app deploys. */
export const MILI_SOURCE_ID = 'milios'

export const WORKER_SOURCES_CATALOG: WorkerSourceSpec[] = [
  {
    id: MILI_SOURCE_ID,
    name: 'Mili',
    repo: 'miladjahani/Milizeroooo',
    url: 'https://github.com/miladjahani/Milizeroooo',
    origin: 'ir',
    mode: 'auto',
    description:
      'Mili (miliconfig) روی Workers + دیتابیس اختصاصی Cloudflare D1 (خودکار ساخته می‌شود و جدول‌هایش را خودش می‌سازد) — هم روی Worker و هم روی Pages مستقر می‌شود و هر بار آخرین نسخهٔ منتشرشده از شاخهٔ main مستقر می‌گردد. صفحهٔ ریشه یک سایت استتار/StudioDocs است و پنل هر استقرار پشت مسیر تصادفی UUID خودش (`env.UUID`) و درگاه `/login` قرار می‌گیرد؛ ساب‌ها هم بر اساس نام کاربری داخل پنل ساخته می‌شوند. فایل پیش از آپلود با چک‌سام رسمی مخزن (هش blob + اندازه) و نشانهٔ هویت پنل مقایسه می‌شود، پس دانلود ناقص یا فایل مخزن دیگر هرگز مستقر نمی‌شود و ورکر با خطای ۱۱۰۱ از کار نمی‌افتد؛ بعد از استقرار، بالا آمدن سرویس با یک درخواست زنده تست می‌شود.',
    lastCommit: '2026-11-17',
    verifiedAt: '2026-11-17',
  },
]

/** Sources the app can deploy automatically (the only kind left). */
export function autoWorkerSources(): WorkerSourceSpec[] {
  return WORKER_SOURCES_CATALOG.filter((s) => s.mode === 'auto')
}

/** Sources that ship their own generator/wizard (link-only). Always empty now. */
export function wizardWorkerSources(): WorkerSourceSpec[] {
  return WORKER_SOURCES_CATALOG.filter((s) => s.mode === 'wizard')
}
