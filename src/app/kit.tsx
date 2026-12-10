import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { canSeePhone, phoneLabel, smsLink, telLink, waLink, type User } from './logic'
import { fileUrl, useStore, me } from './store'
import { PHOTOS } from './photos'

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
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5h.01',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8',
  heart: 'M12 20s-7-4.4-9-9a5 5 0 0 1 9-3a5 5 0 0 1 9 3c-2 4.6-9 9-9 9z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  x: 'M6 6l12 12M18 6L6 18',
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

// Load a file saved in this browser (résumé, photo) as a temporary URL. `version` reloads it after a re-upload.
// shortcut: object URLs are kept for the whole visit (a few photos and résumés), never revoked; revoke on replace if files get large.
const urls = new Map<string, Promise<string | null>>()
export function useFileUrl(key: string | null, version = '') {
  const id = key ? key + '|' + version : ''
  const [state, setState] = useState({ id: '', url: null as string | null, missing: false })
  useEffect(() => {
    if (!key) return
    let live = true
    let p = urls.get(id)
    if (!p) { p = fileUrl(key); urls.set(id, p) }
    void p.then(r => {
      if (!r) urls.delete(id) // look again next time, the file may be uploaded later
      if (live) setState({ id, url: r, missing: !r })
    })
    return () => { live = false }
  }, [key, id])
  return state.id === id ? state : { url: null, missing: false }
}

// Everyone keeps the same shade of blue everywhere, picked from their name.
const TONES = ['bg-chefi text-white', 'bg-chefi-mid text-white', 'bg-chefi-deep text-white', 'bg-chefi-soft text-chefi', 'bg-[#2B4FD8] text-white']
const tone = (name: string) => TONES[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TONES.length]

type Who = Pick<User, 'name' | 'role'> & { id?: string; avatar?: number }
export function Avatar({ u, size = 'h-12 w-12 text-base', ring = false, round = false }: { u: Who; size?: string; ring?: boolean; round?: boolean }) {
  const stock = u.id ? PHOTOS[u.id] : undefined
  const { url } = useFileUrl(!stock && u.avatar && u.id ? 'avatar:' + u.id : null, String(u.avatar ?? ''))
  const src = stock ?? url
  const cls = `shrink-0 ${round || u.role !== 'restaurant' ? 'rounded-full' : 'rounded-xl'} ${size} ${ring ? 'border-4 border-white' : ''}`
  if (src) return <img src={src} alt="" className={`${cls} bg-chefi-wash object-cover`} />
  return <span className={`grid place-items-center font-display font-bold ${tone(u.name)} ${cls}`} aria-hidden="true">{initials(u.name)}</span>
}

export const cardCls = 'rounded-2xl border border-chefi/[.09] bg-white shadow-[0_1px_2px_rgba(10,16,51,.04)]'
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`${cardCls} ${className}`}>{children}</div>
}

export const SampleTag = () => <span className="rounded-md bg-chefi-wash px-1.5 py-0.5 align-middle text-[11px] font-semibold text-chefi/80">Sample</span>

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

// Cover photo with a blue tint, so every banner stays on brand.
export function Banner({ role, className = 'h-20' }: { role: User['role']; className?: string }) {
  const src = PHOTOS[role === 'restaurant' ? 'kitchen' : 'team']
  return (
    <div className={`relative overflow-hidden bg-chefi ${className}`}>
      {src && <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-chefi/55" />
    </div>
  )
}

/* ---------- Phone contact: call, text, WhatsApp, copy ---------- */

export function Contact({ u, compact = false }: { u: User; compact?: boolean }) {
  const s = useStore()
  const viewer = me(s)
  const [note, setNote] = useState('')
  if (!viewer || viewer.id === u.id) return null
  const first = u.name.split(' ')[0]
  if (!u.phone) return compact ? null : <p className="text-sm text-chefi-ink/70">No phone number yet. Send a message on Chefi.</p>
  if (!canSeePhone(s, viewer.id, u)) return <p className="flex items-center gap-1.5 text-sm font-semibold text-chefi-ink/70"><Icon name="lock" className="h-4 w-4" /> Connect with {first} to see their phone number.</p>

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
      <p className={compact ? 'text-sm font-semibold text-chefi-ink/70' : 'font-display text-xl font-bold tracking-tight'}>{phoneLabel(u.phone)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href={telLink(u.phone)} onClick={demo('calls')} className={`${b} bg-chefi text-white hover:bg-chefi-deep`}><Icon name="phone" className="h-4.5 w-4.5" /> Call</a>
        <a href={smsLink(u.phone)} onClick={demo('texts')} className={`${b} bg-chefi-wash text-chefi hover:bg-chefi-soft`}><Icon name="sms" className="h-4.5 w-4.5" /> Text</a>
        <a href={waLink(u.phone, `Hola ${first}, te escribo desde Chefi.`)} target="_blank" rel="noreferrer" onClick={demo('opens WhatsApp with')}
          className={`${b} bg-chefi-wash text-chefi hover:bg-chefi-soft`}><Icon name="whatsapp" className="h-4.5 w-4.5" /> WhatsApp</a>
        {!compact && <button type="button" onClick={copy} className={`${b} text-chefi ring-1 ring-chefi/20 hover:bg-chefi-wash`}><Icon name="copy" className="h-4.5 w-4.5" /> Copy</button>}
      </div>
      {note && <p role="status" className="mt-2 text-xs font-semibold text-chefi-ink/70">{note}</p>}
    </div>
  )
}

export function ResumeLink({ userId, file }: { userId: string; file: { name: string; size: number } }) {
  const { name } = file
  const { url, missing } = useFileUrl('resume:' + userId, name + '|' + file.size) // a new upload gets a new link
  if (missing) return <span className="text-sm text-chefi-ink/60">Résumé saved on another device</span>
  return (
    <a href={url ?? undefined} target="_blank" rel="noreferrer" aria-disabled={!url}
      className="inline-flex items-center gap-2 rounded-xl bg-chefi-wash px-3 py-2 text-sm font-semibold text-chefi hover:bg-chefi-soft">
      <Icon name="file" className="h-5 w-5" /> {name}
    </a>
  )
}
