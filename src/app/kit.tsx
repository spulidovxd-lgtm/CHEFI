import { useEffect, useState, type ReactNode } from 'react'
import type { User } from './logic'
import { resumeUrl } from './store'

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

export function Avatar({ u, size = 'h-12 w-12 text-base', ring = false }: { u: Pick<User, 'name' | 'role'>; size?: string; ring?: boolean }) {
  const shape = u.role === 'restaurant' ? 'rounded-2xl bg-chefi' : 'rounded-full bg-chefi-mid'
  return (
    <span className={`grid shrink-0 place-items-center font-display font-extrabold text-white ${shape} ${size} ${ring ? 'border-4 border-white' : ''}`} aria-hidden="true">
      {initials(u.name)}
    </span>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white ring-1 ring-chefi/10 ${className}`}>{children}</div>
}

export const SampleTag = () => <span className="rounded-full bg-chefi-wash px-2 py-0.5 text-xs font-semibold text-chefi">Sample</span>

export const input = 'h-12 w-full rounded-xl border border-chefi/25 bg-white px-4 text-base text-chefi-ink placeholder:text-chefi-ink/40 focus:border-chefi focus:outline-none'
export const label = 'mb-1.5 block text-sm font-semibold text-chefi-ink'
export const chip = (on: boolean) =>
  `h-10 rounded-full px-4 text-sm font-semibold transition-[transform,background-color] active:scale-95 ${on ? 'bg-chefi text-white' : 'bg-white text-chefi ring-1 ring-chefi/25 hover:bg-chefi-wash'}`

export function ago(ts: number) {
  const d = Math.floor((Date.now() - ts) / 86_400_000)
  if (d <= 0) return 'today'
  return d === 1 ? 'yesterday' : `${d} days ago`
}
export const time = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export function Banner({ role }: { role: User['role'] }) {
  return <div className={`h-20 rounded-t-2xl ${role === 'restaurant' ? 'bg-chefi' : 'bg-gradient-to-r from-chefi to-chefi-mid'}`} />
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
