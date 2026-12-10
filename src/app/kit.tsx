import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { canSeePhone, phoneLabel, smsLink, telLink, waLink, type User } from './logic'
import { resumeUrl, useStore, me } from './store'

const ICONS = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  jobs: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
  chat: 'M4 5h16v11H9l-5 4z',
  people: 'M5 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M2 20c0-3.5 2.5-5.5 6.5-5.5S15 16.5 15 20M15.5 4.6a3.5 3.5 0 0 1 0 6.8M17 14.7c2.8.6 5 2.3 5 5.3',
  user: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c0-4 4-6 8-6s8 2 8 6',
  plus: 'M12 5v14M5 12h14',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  search: 'M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4',
  back: 'M15 5l-7 7 7 7',
  pin: 'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM9.5 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  file: 'M6 3h8l5 5v13H6zM14 3v5h5',
  check: 'M5 12l5 5 9-10',
  send: 'M4 12l16-8-6 16-3-7z',
  phone: 'M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2',
  sms: 'M4 5h16v11H9l-5 4zM8 10.5h.01M12 10.5h.01M16 10.5h.01',
  whatsapp: 'M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.3zM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.8-2-1-1 1a4 4 0 0 1-2.2-2.2l1-1-1-2z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
}
export type IconName = keyof typeof ICONS

export function Icon({ name, className = 'h-6 w-6' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toUpperCase()).join('') || '?'

// Each person keeps the same colour everywhere, picked from their name.
const GRADS = [
  'bg-gradient-to-br from-[#0C198D] to-[#3343C4] text-white',
  'bg-gradient-to-br from-[#3343C4] to-[#7B61FF] text-white',
  'bg-gradient-to-br from-[#0C198D] to-[#2B9BFF] text-white',
  'bg-gradient-to-br from-[#FFC83D] to-[#FF8A3D] text-chefi-ink',
  'bg-gradient-to-br from-[#0A1033] to-[#3343C4] text-white',
  'bg-gradient-to-br from-[#FF6B8B] to-[#7B61FF] text-white',
]
const grad = (name: string) => GRADS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % GRADS.length]

export function Avatar({ u, size = 'h-12 w-12 text-base', ring = false }: { u: Pick<User, 'name' | 'role'>; size?: string; ring?: boolean }) {
  const shape = u.role === 'restaurant' ? 'rounded-2xl' : 'rounded-full'
  return (
    <span className={`grid shrink-0 place-items-center font-display font-extrabold ${grad(u.name)} ${shape} ${size} ${ring ? 'border-4 border-white shadow-md' : ''}`} aria-hidden="true">
      {initials(u.name)}
    </span>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white shadow-[0_1px_2px_rgba(12,25,141,.05),0_14px_34px_-18px_rgba(12,25,141,.28)] ring-1 ring-chefi/[.07] ${className}`}>{children}</div>
}

export const SampleTag = () => <span className="rounded-full bg-chefi-wash px-2 py-0.5 align-middle text-xs font-semibold text-chefi">Sample</span>

export const input = 'h-12 w-full rounded-xl border border-chefi/25 bg-white px-4 text-base text-chefi-ink placeholder:text-chefi-ink/40 focus:border-chefi focus:outline-none'
export const label = 'mb-1.5 block text-sm font-semibold text-chefi-ink'
export const chip = (on: boolean) =>
  `h-10 rounded-full px-4 text-sm font-semibold transition-[transform,background-color] active:scale-95 ${on ? 'bg-chefi text-white' : 'bg-white text-chefi ring-1 ring-chefi/25 hover:bg-chefi-wash'}`

export function ago(ts: number) {
  const min = Math.floor((Date.now() - ts) / 60_000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.floor(h / 24)
  return d === 1 ? 'yesterday' : `${d} days ago`
}
export const time = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export function Banner({ role }: { role: User['role'] }) {
  return <div className={`h-20 ${role === 'restaurant' ? 'bg-gradient-to-r from-chefi-deep to-chefi' : 'bg-gradient-to-r from-chefi via-chefi-mid to-[#7B61FF]'}`} />
}

/* ---------- Phone contact: call, text, WhatsApp, copy ---------- */

export function Contact({ u, compact = false }: { u: User; compact?: boolean }) {
  const s = useStore()
  const viewer = me(s)
  const [note, setNote] = useState('')
  if (!viewer || viewer.id === u.id) return null
  const first = u.name.split(' ')[0]
  if (!u.phone) return compact ? null : <p className="text-sm text-chefi-ink/70">No phone number yet. Send a message on Chefi.</p>
  if (!canSeePhone(s, viewer.id, u)) return <p className="text-sm font-semibold text-chefi-ink/70">🔒 Connect with {first} to see their phone number.</p>

  // Sample accounts use fictional numbers, so explain instead of dialing.
  const demo = (what: string) => (e: MouseEvent) => {
    if (!u.sample) return
    e.preventDefault()
    setNote(`Sample number. With a real account this ${what} ${first} from your phone.`)
  }
  const copy = () => {
    const n = phoneLabel(u.phone)
    void (navigator.clipboard?.writeText(n) ?? Promise.reject()).then(() => setNote(`Copied ${n} ✓`), () => setNote(`Number: ${n}`))
  }
  const b = 'inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold whitespace-nowrap transition-[transform,background-color] active:scale-95'
  return (
    <div>
      <p className={compact ? 'text-sm font-semibold text-chefi-ink/70' : 'font-display text-2xl font-extrabold tracking-tight'}>{phoneLabel(u.phone)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href={telLink(u.phone)} onClick={demo('calls')} className={`${b} bg-chefi text-white hover:bg-gold hover:text-chefi`}><Icon name="phone" className="h-4.5 w-4.5" /> Call</a>
        <a href={smsLink(u.phone)} onClick={demo('texts')} className={`${b} bg-chefi-wash text-chefi hover:bg-chefi-soft`}><Icon name="sms" className="h-4.5 w-4.5" /> Text</a>
        <a href={waLink(u.phone, `Hola ${first}, te escribo desde Chefi 👋`)} target="_blank" rel="noreferrer" onClick={demo('opens WhatsApp with')}
          className={`${b} bg-[#25D366]/15 text-[#0B6B34] hover:bg-[#25D366]/25`}><Icon name="whatsapp" className="h-4.5 w-4.5" /> WhatsApp</a>
        {!compact && <button type="button" onClick={copy} className={`${b} text-chefi ring-1 ring-chefi/20 hover:bg-chefi-wash`}><Icon name="copy" className="h-4.5 w-4.5" /> Copy</button>}
      </div>
      {note && <p role="status" className="mt-2 text-xs font-semibold text-chefi-ink/70">{note}</p>}
    </div>
  )
}

export function ResumeLink({ userId, name }: { userId: string; name: string }) {
  const [url, setUrl] = useState<string | null>(null)
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    let u: string | null = null
    void resumeUrl(userId).then(r => { u = r; setUrl(r); setMissing(!r) })
    return () => { if (u) URL.revokeObjectURL(u) }
  }, [userId, name])
  if (missing) return <span className="text-sm text-chefi-ink/60">Résumé saved on another device</span>
  return (
    <a href={url ?? undefined} target="_blank" rel="noreferrer" aria-disabled={!url}
      className="inline-flex items-center gap-2 rounded-xl bg-chefi-wash px-3 py-2 text-sm font-semibold text-chefi hover:bg-chefi-soft">
      <Icon name="file" className="h-5 w-5" /> {name}
    </a>
  )
}
