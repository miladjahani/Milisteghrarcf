import { useEffect, useState, useRef, useCallback } from 'react'
import { api } from '../lib/api'
import { useNavigate } from 'react-router-dom'
import {
  Rocket,
  Loader2,
  Check,
  ChevronLeft,
  Settings,
  Cloud,
  AlertCircle,
  Sparkles,
  Terminal,
  RefreshCw,
  ExternalLink,
  KeyRound,
  Server,
  FileCode2,
} from 'lucide-react'
import type { CFToken } from '../lib/types'
import { autoWorkerSources } from '../../shared/worker-sources'
import { buildCfTokenUrl, cfPermissionLabels } from '../../shared/cf-token'

/**
 * The only deployable source. Both the bot and this wizard read the same
 * catalog entry, so the screen can never offer a different project.
 */
const SOURCE = autoWorkerSources()[0]

function genUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16)
  })
}

const NAME_PREFIXES = ['studio-ui-', 'docs-web-', 'canvas-app-', 'folio-hub-', 'vitals-log-']

function genName() {
  const prefix = NAME_PREFIXES[Math.floor(Math.random() * NAME_PREFIXES.length)]
  return prefix + genUuid().replace(/-/g, '').slice(0, 8)
}

function validName(n: string) {
  return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/.test(n ?? '')
}

function validPath(p: string) {
  return !p || /^\/?[A-Za-z0-9_-]+$/.test(p)
}

type Method = 'workers' | 'pages'

export default function DeployWizard() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState(1)
  const [tokens, setTokens] = useState<CFToken[]>([])
  const [loading, setLoading] = useState(true)

  const [name, setName] = useState(genName())
  const [uuid, setUuid] = useState(genUuid())
  const [customPath, setCustomPath] = useState('')
  const [method, setMethod] = useState<Method>('workers')
  const [selectedToken, setSelectedToken] = useState('')
  const [proxyIP, setProxyIP] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [deploying, setDeploying] = useState(false)
  const [deployLogs, setDeployLogs] = useState<string[]>([])
  const [deployResult, setDeployResult] = useState<{ success: boolean; message: string; url?: string; panelUrl?: string } | null>(null)

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    let cancelled = false
    api<{ data: CFToken[] }>('/tokens')
      .then(({ data }) => {
        if (cancelled) return
        const active = (data ?? []).filter((t) => t.status === 'active')
        setTokens(active)
        if (active.length > 0) setSelectedToken(active[0].id)
      })
      .catch(() => setTokens([]))
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  useEffect(() => stopPolling, [stopPolling])

  const startPolling = useCallback((deploymentId: string) => {
    stopPolling()
    const startedAt = Date.now()
    const tick = async () => {
      type DepState = { status?: string; logs?: string | null; worker_url?: string | null; panel_url?: string | null; error_message?: string | null } | null
      let dep: DepState = null
      try {
        dep = (await api<{ data: DepState }>(`/deployments/${deploymentId}`)).data
      } catch { /* transient network error — keep polling */ }
      if (!dep) return

      if (dep.logs) setDeployLogs(dep.logs.split('\n').filter(Boolean))

      if (dep.status === 'deployed') {
        stopPolling()
        setDeploying(false)
        setDeployResult({
          success: true,
          message: 'ورکر با موفقیت مستقر شد!',
          url: dep.worker_url ?? undefined,
          panelUrl: dep.panel_url ?? undefined,
        })
      } else if (dep.status === 'failed') {
        stopPolling()
        setDeploying(false)
        setDeployResult({ success: false, message: dep.error_message ?? 'استقرار ناموفق بود' })
      } else if (Date.now() - startedAt > 4 * 60 * 1000) {
        stopPolling()
        setDeploying(false)
        setDeployResult({ success: false, message: 'استقرار بیش از حد طول کشید. وضعیت را در صفحه ورکرها بررسی کنید.' })
      }
    }
    void tick()
    pollRef.current = setInterval(tick, 2000)
  }, [stopPolling])

  const handleDeploy = async () => {
    if (deploying) return
    setError(null)

    if (!validName(name)) { setError('نام نامعتبر است — حروف کوچک انگلیسی، عدد و خط‌تیره'); return }
    if (!validPath(customPath)) { setError('مسیر سفارشی نامعتبر است — فقط حروف، عدد، خط‌تیره و زیرخط'); return }
    if (!uuid.trim()) { setError('UUID خالی است'); return }
    const token = tokens.find((t) => t.id === selectedToken) ?? null
    if (!token) { setError('ابتدا یک توکن فعال کلودفلر انتخاب کنید'); return }

    setDeploying(true)
    setDeployResult(null)
    setDeployLogs(['در حال ارسال درخواست استقرار…'])

    try {
      const { data: dep } = await api<{ data: { id: string; status?: string; error_message?: string | null } }>('/deployments', {
        method: 'POST',
        body: {
          name,
          uuid,
          custom_path: customPath || undefined,
          method,
          worker_source: SOURCE.id,
          proxyip: proxyIP || undefined,
          admin_password: adminPassword || undefined,
          cf_token_id: token.id,
        },
      })

      if (dep?.status === 'failed') {
        setDeployResult({ success: false, message: dep.error_message ?? 'استقرار بلافاصله ناموفق بود' })
        setDeploying(false)
        return
      }
      if (dep?.id) {
        startPolling(dep.id)
      } else {
        throw new Error('شناسه استقرار دریافت نشد')
      }
    } catch (err) {
      setDeployResult({ success: false, message: err instanceof Error ? err.message : 'خطای شبکه' })
      setDeploying(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-brand-400" /></div>
  }

  if (tokens.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">استقرار Mili</h1>
          <p className="text-slate-400 text-sm mt-1">ورکر به‌صورت خودکار از مخزن Mili دانلود و روی کلودفلر مستقر می‌شود.</p>
        </div>

        <div className="glass-card p-12 text-center">
          <AlertCircle className="w-12 h-12 text-warning-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white mb-2">ابتدا یک توکن اضافه کنید</h3>
          <p className="text-slate-400 text-sm mb-6">برای استقرار به توکن API کلودفلر با دسترسی Workers، D1 و Pages نیاز دارید</p>
          <button onClick={() => navigate('/tokens')} className="btn-primary">رفتن به مدیریت توکن</button>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <h2 className="text-sm font-bold text-white">ساخت توکن در سه قدم</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a href="https://dash.cloudflare.com/sign-up" target="_blank" rel="noopener noreferrer" className="group p-4 rounded-xl bg-slate-900/40 border border-slate-800/50 hover:border-brand-500/40 transition-all">
              <div className="p-2 rounded-lg bg-blue-500/10 w-fit mb-2"><Cloud className="w-4 h-4 text-blue-400" /></div>
              <h3 className="text-sm font-bold text-white mb-1">۱. حساب کلودفلر</h3>
              <p className="text-xs text-slate-400 leading-relaxed">با ایمیل شخصی خودتان ثبت‌نام کنید و تأیید کنید.</p>
            </a>
            <a href={buildCfTokenUrl()} target="_blank" rel="noopener noreferrer" className="group p-4 rounded-xl bg-slate-900/40 border border-brand-500/30 bg-brand-500/5 transition-all">
              <div className="p-2 rounded-lg bg-brand-500/10 w-fit mb-2"><KeyRound className="w-4 h-4 text-brand-400" /></div>
              <h3 className="text-sm font-bold text-white mb-1">۲. ساخت توکن</h3>
              <p className="text-xs text-slate-400 leading-relaxed">این لینک فقط دسترسی‌های لازم را انتخاب می‌کند: {cfPermissionLabels().join('، ')}.</p>
              <span className="inline-flex items-center gap-1 text-xs text-brand-300 mt-3">ساخت توکن <ExternalLink className="w-3 h-3" /></span>
            </a>
            <button onClick={() => navigate('/tokens')} className="group p-4 rounded-xl bg-slate-900/40 border border-slate-800/50 hover:border-brand-500/40 transition-all text-right">
              <div className="p-2 rounded-lg bg-green-500/10 w-fit mb-2"><Check className="w-4 h-4 text-green-400" /></div>
              <h3 className="text-sm font-bold text-white mb-1">۳. ثبت توکن</h3>
              <p className="text-xs text-slate-400 leading-relaxed">توکن را در بخش توکن‌ها ذخیره کنید؛ اعتبار آن قبل از ذخیره بررسی می‌شود.</p>
            </button>
          </div>
        </div>
      </div>
    )
  }

  const steps = [
    { num: 1, label: 'نام و کلید', icon: Terminal },
    { num: 2, label: 'تنظیمات', icon: Settings },
    { num: 3, label: 'استقرار', icon: Rocket },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">استقرار Mili</h1>
        <p className="text-slate-400 text-sm mt-1">مخزن {SOURCE.repo} — آخرین نسخه از شاخهٔ main مستقر می‌شود.</p>
      </div>

      <div className="glass-card p-4 flex items-center gap-3 border-brand-500/20">
        <div className="p-2 rounded-lg bg-brand-500/10"><Sparkles className="w-5 h-5 text-brand-400" /></div>
        <div>
          <p className="text-sm text-white font-medium">استقرار کاملاً خودکار</p>
          <p className="text-xs text-slate-400">کد ورکر با چک‌سام بررسی می‌شود، دیتابیس D1 ساخته می‌شود و bindings تنظیم می‌گردد.</p>
        </div>
      </div>

      <div className="flex items-center justify-between max-w-2xl">
        {steps.map((s, i) => {
          const Icon = s.icon
          const isActive = step === s.num
          const isDone = step > s.num
          return (
            <div key={s.num} className="flex items-center flex-1">
              <div className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                  isDone ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                  isActive ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' :
                  'bg-slate-800/50 text-slate-500 border border-slate-700/50'
                }`}>
                  {isDone ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className={`text-xs font-medium ${isActive ? 'text-white' : 'text-slate-500'}`}>{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 rounded transition-all duration-300 ${isDone ? 'bg-green-500/50' : 'bg-slate-800'}`} />
              )}
            </div>
          )
        })}
      </div>

      <div className="glass-card p-6 lg:p-8 min-h-[300px]">
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className="block text-sm text-slate-300 mb-2 font-medium">نام ورکر</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value.trim().toLowerCase())}
                  placeholder="my-awesome-worker"
                  className="input-field flex-1"
                  dir="ltr"
                />
                <button onClick={() => setName(genName())} type="button" className="btn-ghost flex items-center gap-1.5" title="نام تصادفی">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-2">حروف کوچک، عدد، خط‌تیره · می‌شود <code className="text-brand-300">{name}.workers.dev</code></p>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2 font-medium">رمز دسترسی (UUID)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={uuid}
                  onChange={(e) => setUuid(e.target.value.trim())}
                  className="input-field flex-1 font-mono text-sm"
                  dir="ltr"
                />
                <button onClick={() => setUuid(genUuid())} type="button" className="btn-ghost flex items-center gap-1.5" title="تولید UUID جدید">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-2">این کلید خصوصی پنل شماست — هر کس آن را داشته باشد می‌تواند پنل را مدیریت کند</p>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2 font-medium">مسیر سفارشی — اختیاری</label>
              <input
                type="text"
                value={customPath}
                onChange={(e) => setCustomPath(e.target.value.trim())}
                placeholder="مثلاً mypath"
                className="input-field"
                dir="ltr"
              />
              <p className="text-xs text-slate-500 mt-2">اگر خالی باشد، مسیر پنل از UUID ساخته می‌شود.</p>
            </div>

            <div className="flex justify-end">
              <button
                disabled={!name.trim() || !validName(name) || !validPath(customPath) || !uuid.trim()}
                onClick={() => setStep(2)}
                className="btn-primary flex items-center gap-2"
              >
                مرحله بعد <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className="block text-sm text-slate-300 mb-2 font-medium">روش اجرا</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {([
                  { id: 'workers' as Method, icon: Server, title: 'Cloudflare Workers', desc: 'سریع‌ترین راه؛ دامنهٔ workers.dev و D1 خودکار.' },
                  { id: 'pages' as Method, icon: FileCode2, title: 'Cloudflare Pages', desc: 'همان منابع روی پروژهٔ Pages؛ مناسب اتصال دامنهٔ شخصی.' },
                ]).map((m) => {
                  const Icon = m.icon
                  const active = method === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={`text-right p-4 rounded-xl border transition-all ${active ? 'border-brand-500/60 bg-brand-500/10' : 'border-slate-800/60 bg-slate-900/30 hover:border-slate-700'}`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className={`w-4 h-4 ${active ? 'text-brand-300' : 'text-slate-400'}`} />
                        <span className="text-sm font-bold text-white">{m.title}</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{m.desc}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2 font-medium">توکن کلودفلر</label>
              <select value={selectedToken} onChange={(e) => setSelectedToken(e.target.value)} className="input-field">
                {tokens.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <p className="text-xs text-slate-500 mt-2">توکن فقط برای همین استقرار استفاده می‌شود.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-300 mb-2 font-medium">ProxyIP — اختیاری</label>
                <input
                  type="text"
                  value={proxyIP}
                  onChange={(e) => setProxyIP(e.target.value.trim())}
                  placeholder="proxy.example.com"
                  className="input-field"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-2 font-medium">رمز ادمین — اختیاری</label>
                <input
                  type="text"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="خالی بگذارید تا خودکار ساخته شود"
                  className="input-field"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(1)} className="btn-ghost">مرحله قبل</button>
              <button disabled={!selectedToken} onClick={() => setStep(3)} className="btn-primary flex items-center gap-2">
                مرحله بعد <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><span className="text-slate-400">منبع</span><span className="text-white">{SOURCE.name} · <code className="text-brand-300" dir="ltr">{SOURCE.repo}</code></span></div>
              <div className="flex justify-between gap-3"><span className="text-slate-400">نام</span><code className="text-white" dir="ltr">{name}</code></div>
              <div className="flex justify-between gap-3"><span className="text-slate-400">روش</span><span className="text-white">{method === 'pages' ? 'Cloudflare Pages' : 'Cloudflare Workers'}</span></div>
              <div className="flex justify-between gap-3"><span className="text-slate-400">UUID</span><code className="text-white" dir="ltr">{uuid.slice(0, 8)}…</code></div>
              <div className="flex justify-between gap-3"><span className="text-slate-400">توکن</span><span className="text-white">{tokens.find((t) => t.id === selectedToken)?.name ?? '—'}</span></div>
            </div>

            <button
              onClick={handleDeploy}
              disabled={deploying}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {deploying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
              {deploying ? 'در حال استقرار…' : 'شروع استقرار'}
            </button>

            {deployLogs.length > 0 && (
              <div className="rounded-xl bg-slate-950/70 border border-slate-800/60 p-4 max-h-64 overflow-y-auto">
                <pre className="text-xs text-slate-400 whitespace-pre-wrap font-mono" dir="ltr">{deployLogs.join('\n')}</pre>
              </div>
            )}

            {deployResult && (
              <div className={`p-4 rounded-xl border ${deployResult.success ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                <p className={`text-sm font-medium ${deployResult.success ? 'text-green-300' : 'text-red-300'}`}>{deployResult.message}</p>
                {deployResult.url && (
                  <a href={deployResult.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-300 mt-2 break-all" dir="ltr">
                    {deployResult.url} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                )}
                {deployResult.panelUrl && (
                  <a href={deployResult.panelUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-300 mt-1 break-all" dir="ltr">
                    {deployResult.panelUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                )}
              </div>
            )}

            <div className="flex justify-between">
              <button onClick={() => setStep(2)} className="btn-ghost" disabled={deploying}>مرحله قبل</button>
              <button onClick={() => navigate('/deployments')} className="btn-ghost">ورکرهای من</button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}
    </div>
  )
}
