import { useEffect, useState, useCallback } from 'react'
import { api } from '../lib/api'
import type { CFToken } from '../lib/types'
import {
  KeyRound,
  Plus,
  Trash2,
  Loader2,
  Copy,
  Check,
  Eye,
  EyeOff,
  ShieldCheck,
  X,
  ExternalLink,
  Cloud,
  Sparkles,
  Wand2,
  AlertCircle,
} from 'lucide-react'
import { buildCfTokenUrl, cfPermissionLabels, cfPermissionKeyCount } from '../../shared/cf-token'

/**
 * Cloudflare tokens only: a Cloudflare API token is the only credential the
 * app needs to deploy Mili.
 *
 * The template (permission list + pre-fill URL) is in shared/cf-token.ts so the
 * Tokens page, the deploy wizard and the bot all hand out the same link.
 */
export default function Tokens() {
  const [tokens, setTokens] = useState<CFToken[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newToken, setNewToken] = useState('')
  const [saving, setSaving] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [visibleIds, setVisibleIds] = useState<Set<string>>(new Set())

  const load = useCallback(async () => {
    try {
      const { data } = await api<{ data: CFToken[] }>('/tokens')
      setTokens(data ?? [])
    } catch {
      setTokens([])
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setAddError(null)
    try {
      await api('/tokens', { method: 'POST', body: { name: newName, token: newToken } })
      setNewName('')
      setNewToken('')
      setShowAdd(false)
      load()
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'خطا در ذخیره توکن')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`توکن «${name}» حذف شود؟`)) return
    try { await api(`/tokens/${id}`, { method: 'DELETE' }) } catch { /* ignore */ }
    load()
  }

  const toggleVisible = (id: string) => {
    const next = new Set(visibleIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setVisibleIds(next)
  }

  const copyToken = (id: string, token: string) => {
    navigator.clipboard.writeText(token)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const maskToken = (t: string) => t.slice(0, 6) + '••••••••••••••••' + t.slice(-4)

  const openAdd = () => { setAddError(null); setShowAdd(true) }

  if (loading) {
    return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-brand-400" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-white">توکن‌های کلودفلر</h1>
          <p className="text-slate-400 text-sm mt-1">توکن API کلودفلر برای استقرار ورکر Mili</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> افزودن توکن
        </button>
      </div>

      {/* Token permissions + creation link */}
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-brand-400" />
          <h2 className="text-sm font-bold text-white">توکن لازم برای Mili</h2>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          این توکن فقط به چیزهایی دسترسی دارد که Mili لازم دارد ({cfPermissionKeyCount()} گروه دسترسی).
          دسترسی‌های اضافه — KV، R2، Zone، DNS، SSL، Cache و مدیریت توکن — انتخاب نمی‌شوند.
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {cfPermissionLabels().map((label) => (
            <span key={label} className="text-xs px-2.5 py-1 rounded-lg bg-slate-900/60 border border-slate-800/60 text-slate-300" dir="ltr">
              {label}
            </span>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <a href={buildCfTokenUrl()} target="_blank" rel="noopener noreferrer" className="btn-primary flex items-center justify-center gap-2">
            <Wand2 className="w-4 h-4" /> ساخت توکن با دسترسی‌های از پیش انتخاب‌شده
            <ExternalLink className="w-3 h-3" />
          </a>
          <a href="https://dash.cloudflare.com/sign-up" target="_blank" rel="noopener noreferrer" className="btn-ghost flex items-center justify-center gap-2">
            <Cloud className="w-4 h-4 text-blue-400" /> ساخت حساب کلودفلر
          </a>
        </div>
        <p className="text-xs text-slate-500 mt-3">
          برای ثبت‌نام، از ایمیل شخصی خودتان استفاده کنید. ایمیل یک‌بارمصرف باعث محدودشدن حساب و ارسال گزارش سوءاستفاده از طرف کلودفلر می‌شود.
        </p>
      </div>

      {/* Add form */}
      {showAdd && (
        <form onSubmit={handleAdd} className="glass-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2"><KeyRound className="w-4 h-4 text-brand-400" /> افزودن توکن کلودفلر</h2>
            <button type="button" onClick={() => setShowAdd(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">نام</label>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="مثلاً وکر اصلی" className="input-field" required />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">توکن API</label>
            <input value={newToken} onChange={(e) => setNewToken(e.target.value)} placeholder="Cloudflare API token" className="input-field font-mono text-sm" dir="ltr" required />
          </div>
          {addError && (
            <p className="text-xs text-red-300 flex items-center gap-2"><AlertCircle className="w-3.5 h-3.5" /> {addError}</p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost">انصراف</button>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              {saving ? 'در حال بررسی…' : 'بررسی و ذخیره'}
            </button>
          </div>
        </form>
      )}

      {/* Token list */}
      <div className="glass-card divide-y divide-slate-800/60">
        {tokens.length === 0 && (
          <div className="p-10 text-center">
            <KeyRound className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-400">هنوز توکنی ثبت نشده است.</p>
          </div>
        )}
        {tokens.map((t) => (
          <div key={t.id} className="p-4 flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-[180px]">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${t.status === 'active' ? 'bg-green-400' : 'bg-slate-600'}`} />
                <p className="text-sm font-medium text-white">{t.name}</p>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-1" dir="ltr">
                {visibleIds.has(t.id) ? t.token : maskToken(t.token)}
              </p>
            </div>
            <button onClick={() => toggleVisible(t.id)} className="btn-ghost p-2" title="نمایش/پنهان">
              {visibleIds.has(t.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <button onClick={() => copyToken(t.id, t.token)} className="btn-ghost p-2" title="کپی">
              {copiedId === t.id ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button onClick={() => handleDelete(t.id, t.name)} className="btn-ghost p-2 text-red-400" title="حذف">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
