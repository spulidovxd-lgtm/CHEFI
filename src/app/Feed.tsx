import { Fragment, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { btn, fireConfetti } from '../ui'
import {
  DISH_EMOJIS, REACTIONS, TAGS, badges, filterJobs, filterTalent, level, payLabel, openVacancies,
  type Post, type PostTag, type User,
} from './logic'
import { useStore, me, userById, addPost, react, go } from './store'
import { Avatar, Card, Icon, SampleTag, ago } from './kit'
import { ProfileMini, Checklist, JobRow } from './Work'

const near = (u: User) => (a: User, b: User) => Number(a.city !== u.city) - Number(b.city !== u.city)

/* ---------- Stories: who is hiring now / who is open to work ---------- */

export function Stories({ viewer }: { viewer: User | null }) {
  const s = useStore()
  const pro = viewer?.role !== 'restaurant'
  const people = pro
    ? s.users.filter(r => r.role === 'restaurant' && openVacancies(s, r.id) > 0)
    : s.users.filter(p => p.role === 'pro' && p.id !== viewer?.id && p.availability.length > 0)
  if (viewer) people.sort(near(viewer))
  return (
    <Card className="p-4">
      <h2 className="mb-3 text-sm font-bold text-chefi-ink/70">{pro ? '🔥 Hiring now' : '✨ Open to work'}</h2>
      <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        {people.map(x => (
          <li key={x.id} className="w-[78px] shrink-0">
            <a href={viewer ? `#p-${x.id}` : '#join-pro'} className="group flex w-full flex-col items-center gap-1.5 text-center">
              <span className="rounded-full bg-[conic-gradient(from_200deg,#FFC83D,#FF6B8B,#7B61FF,#3343C4,#FFC83D)] p-[3px] transition-transform group-hover:scale-105 group-active:scale-95">
                <span className="block rounded-full bg-white p-[2px]"><Avatar u={{ name: x.name, role: 'pro' }} size="h-14 w-14 text-base" /></span>
              </span>
              <span className="w-full truncate text-xs font-bold text-chefi-ink">{x.name}</span>
              <span className="w-full truncate text-[11px] text-chefi-ink/60">{pro ? `${openVacancies(s, x.id)} open · ${x.city}` : x.headline}</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/* ---------- Composer ---------- */

function Composer({ u }: { u: User }) {
  const [text, setText] = useState('')
  const [tag, setTag] = useState<PostTag>(u.role === 'pro' ? 'dish' : 'hiring')
  const [emoji, setEmoji] = useState<string | undefined>()
  const [err, setErr] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const problem = addPost(u.id, text, tag, emoji)
    if (problem) return setErr(problem)
    setText(''); setEmoji(undefined); setErr('')
    fireConfetti()
  }
  return (
    <Card className="p-4 sm:p-5">
      <form onSubmit={submit}>
        <div className="flex gap-3">
          <Avatar u={u} size="h-11 w-11 text-sm" />
          <label className="flex-1">
            <span className="sr-only">Write a post</span>
            <textarea value={text} onChange={e => setText(e.target.value)} maxLength={500} rows={2}
              placeholder={u.role === 'pro' ? 'Share a dish, a kitchen tip or how your shift went…' : 'Share your kitchen, a family meal or who you’re hiring…'}
              className="w-full resize-none rounded-2xl bg-chefi-wash px-4 py-3 text-base placeholder:text-chefi-ink/45 focus:bg-white focus:ring-2 focus:ring-chefi focus:outline-none" />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Post type">
          {(Object.keys(TAGS) as PostTag[]).map(k => (
            <button key={k} type="button" role="radio" aria-checked={tag === k} onClick={() => setTag(k)}
              className={`h-9 rounded-full px-3 text-sm font-semibold transition active:scale-95 ${tag === k ? 'bg-chefi text-white' : 'bg-chefi-wash text-chefi hover:bg-chefi-soft'}`}>
              {TAGS[k].emoji} {TAGS[k].label}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Add a picture emoji">
          {DISH_EMOJIS.map(x => (
            <button key={x} type="button" role="radio" aria-checked={emoji === x} aria-label={`Picture ${x}`} onClick={() => setEmoji(emoji === x ? undefined : x)}
              className={`grid h-9 w-9 place-items-center rounded-xl text-xl transition hover:scale-110 active:scale-90 ${emoji === x ? 'bg-gold ring-2 ring-chefi' : 'hover:bg-chefi-wash'}`}>{x}</button>
          ))}
          <span className="ml-auto text-xs text-chefi-ink/50">{text.length}/500</span>
          <button className={`${btn.base} ${btn.primary} h-10 px-5`}>Post</button>
        </div>
        {err && <p className="mt-2 text-sm font-semibold text-red-700" role="alert">{err}</p>}
      </form>
    </Card>
  )
}

/* ---------- One post ---------- */

export function PostCard({ p }: { p: Post }) {
  const s = useStore()
  const viewer = me(s)
  const a = userById(p.author, s)
  if (!a) return null
  const t = TAGS[p.tag]
  const mine = viewer ? p.reacts[viewer.id] : undefined
  const total = Object.keys(p.reacts).length
  const top = REACTIONS.filter(x => Object.values(p.reacts).includes(x.r)).map(x => x.r).join('')
  return (
    <motion.article initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(12,25,141,.05),0_14px_34px_-18px_rgba(12,25,141,.28)] ring-1 ring-chefi/[.07]">
      <header className="flex items-center gap-3 p-4 pb-2">
        <a href={viewer ? `#p-${a.id}` : '#join-pro'}><Avatar u={a} size="h-11 w-11 text-sm" /></a>
        <div className="min-w-0 flex-1">
          <a href={viewer ? `#p-${a.id}` : '#join-pro'} className="font-bold hover:underline">{a.name}</a> {a.sample && <SampleTag />}
          <p className="truncate text-sm text-chefi-ink/60">{a.role === 'pro' ? a.headline : a.kind} · {a.city} · {ago(p.at)}</p>
        </div>
        <span className="shrink-0 rounded-full bg-chefi-wash px-2.5 py-1 text-xs font-bold text-chefi">{t.emoji} {t.label}</span>
      </header>
      <p className="px-4 pb-3 whitespace-pre-line text-[15px] leading-relaxed text-chefi-ink/90">{p.text}</p>
      {p.emoji && <div className={`mx-4 grid h-44 place-items-center rounded-2xl ${t.tile}`}><span className="text-7xl drop-shadow-lg" aria-hidden="true">{p.emoji}</span></div>}
      <div className="flex items-center justify-between px-4 pt-3 text-sm text-chefi-ink/60">
        <span>{total > 0 ? <>{top} {total}</> : 'Be the first to react'}</span>
        {p.tag === 'hiring' && a.role === 'restaurant' && <a href={viewer ? `#p-${a.id}` : '#join-pro'} className="font-semibold text-chefi hover:underline">See vacancies →</a>}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-chefi/10 p-2">
        {REACTIONS.map(x => (
          <motion.button key={x.r} whileTap={{ scale: 1.35 }} aria-pressed={mine === x.r} aria-label={x.label}
            onClick={() => (viewer ? react(p.id, viewer.id, x.r) : go('join-pro'))}
            className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${mine === x.r ? 'bg-gold text-chefi' : 'text-chefi-ink/70 hover:bg-chefi-wash'}`}>
            <span className="text-lg">{x.r}</span> <span className="hidden sm:inline">{x.label}</span>
          </motion.button>
        ))}
        {viewer && viewer.id !== a.id && (
          <a href={`#chat-${a.id}`} className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-chefi hover:bg-chefi-wash"><Icon name="chat" className="h-5 w-5" /> Message</a>
        )}
      </div>
    </motion.article>
  )
}

/* ---------- Badges and kitchen level ---------- */

export function BadgesCard({ u }: { u: User }) {
  const s = useStore()
  const self = me(s)?.id === u.id
  const lv = level(s, u)
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-extrabold">Badges</h2>
        <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-chefi">{lv.name}</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-chefi-wash" role="progressbar" aria-valuenow={lv.earned} aria-valuemin={0} aria-valuemax={lv.total} aria-label="Badges unlocked">
        <div className="h-full rounded-full bg-gradient-to-r from-[#FFC83D] to-[#FF8A3D] transition-[width]" style={{ width: `${(lv.earned / lv.total) * 100}%` }} />
      </div>
      <p className="mt-1 text-xs text-chefi-ink/60">{lv.earned} of {lv.total} unlocked{self && lv.earned < lv.total ? ' · keep going to level up' : ''}</p>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {badges(s, u).map(b => (
          <li key={b.label} title={b.earned ? b.label : b.hint} className={`rounded-2xl p-2 text-center ${b.earned ? 'bg-chefi-wash' : 'bg-chefi-ink/[.04]'}`}>
            <span className={`block text-2xl ${b.earned ? '' : 'opacity-40 grayscale'}`} aria-hidden="true">{b.emoji}</span>
            <span className={`mt-1 block text-[11px] leading-tight font-semibold ${b.earned ? 'text-chefi' : 'text-chefi-ink/50'}`}>
              {b.earned ? b.label : self ? b.hint : `🔒 ${b.label}`}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/* ---------- Home: the kitchen feed ---------- */

export function FeedHome() {
  const s = useStore()
  const u = me(s)!
  const pro = u.role === 'pro'
  const posts = [...s.posts].sort((a, b) => b.at - a.at)
  const applied = new Set(s.apps.filter(a => a.proId === u.id).map(a => a.jobId))
  const byCity = (id: string) => Number(userById(id, s)?.city !== u.city)
  const jobs = filterJobs(s, { q: '', contract: '', minPay: 0, minRating: 0 }).filter(j => !applied.has(j.id)).sort((a, b) => byCity(a.restaurantId) - byCity(b.restaurantId))
  const talent = filterTalent(s, { q: '', skill: '', contract: '' }).filter(p => p.availability.length > 0).sort(near(u))
  const mine = s.jobs.filter(j => j.restaurantId === u.id && j.open)

  const pick = (i: number) => {
    if (pro) {
      const j = jobs[i]
      return j && (
        <Card className="overflow-hidden">
          <p className="bg-gradient-to-r from-chefi to-chefi-mid px-5 py-2 text-sm font-bold text-white">💼 Job for you{userById(j.restaurantId, s)?.city === u.city ? ` in ${u.city}` : ''}</p>
          <JobRow j={j} />
        </Card>
      )
    }
    const p = talent[i]
    return p && (
      <Card className="flex flex-wrap items-center gap-4 p-5">
        <p className="w-full text-sm font-bold text-chefi">⭐ Open to work{p.city === u.city ? ` in ${u.city}` : ''}</p>
        <Avatar u={p} size="h-14 w-14 text-lg" />
        <div className="min-w-0 flex-1">
          <a href={`#p-${p.id}`} className="font-display text-lg font-extrabold hover:underline">{p.name}</a> {p.sample && <SampleTag />}
          <p className="text-sm text-chefi-ink/70">{p.headline} · {p.years} yrs · {p.city}</p>
          <p className="mt-1 flex flex-wrap gap-1">{p.skills.slice(0, 3).map(k => <span key={k} className="rounded-full bg-chefi-wash px-2 py-0.5 text-xs font-semibold text-chefi">{k}</span>)}</p>
        </div>
        <a href={`#chat-${p.id}`} className={`${btn.base} ${btn.primary} h-10 px-4`}>Message</a>
      </Card>
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)_300px]">
      <aside className="hidden lg:block"><div className="sticky top-22 space-y-4"><ProfileMini u={u} /><BadgesCard u={u} /></div></aside>
      <section className="min-w-0 space-y-4" aria-label="Kitchen feed">
        <Stories viewer={u} />
        <Composer u={u} />
        {posts.map((p, i) => <Fragment key={p.id}><PostCard p={p} />{i % 3 === 1 && pick(Math.floor(i / 3))}</Fragment>)}
        <p className="py-4 text-center text-sm text-chefi-ink/50">You’re all caught up 👨‍🍳</p>
      </section>
      <aside className="hidden lg:block"><div className="sticky top-22 space-y-4">
        {pro ? (
          <Card className="p-5">
            <h2 className="font-display text-lg font-extrabold">Jobs for you</h2>
            <ul className="mt-3 space-y-3">
              {jobs.slice(0, 4).map(j => {
                const r = userById(j.restaurantId, s)!
                return (
                  <li key={j.id}><a href={`#job-${j.id}`} className="group flex items-center gap-3">
                    <Avatar u={r} size="h-10 w-10 text-xs" />
                    <span className="min-w-0"><b className="block truncate group-hover:underline">{j.role}</b><span className="block truncate text-xs text-chefi-ink/60">{r.name} · {payLabel(j)}</span></span>
                  </a></li>
                )
              })}
            </ul>
            <a href="#jobs" className="mt-4 inline-block text-sm font-bold text-chefi hover:underline">See all {jobs.length} jobs →</a>
          </Card>
        ) : (
          <Card className="p-5">
            <h2 className="font-display text-lg font-extrabold">Your vacancies</h2>
            {mine.length ? (
              <ul className="mt-3 space-y-3">
                {mine.map(j => {
                  const n = s.apps.filter(a => a.jobId === j.id).length
                  return <li key={j.id}><a href={`#job-${j.id}`} className="flex justify-between gap-2 hover:underline"><b className="truncate">{j.role}</b><span className="shrink-0 rounded-full bg-gold px-2 text-xs font-bold leading-6 text-chefi">{n} {n === 1 ? 'applicant' : 'applicants'}</span></a></li>
                })}
              </ul>
            ) : <p className="mt-2 text-sm text-chefi-ink/70">No open vacancies yet.</p>}
            <a href="#jobs" className="mt-4 inline-block text-sm font-bold text-chefi hover:underline">Manage hiring →</a>
          </Card>
        )}
        <Checklist u={u} />
        <Card className="bg-gradient-to-br from-chefi to-chefi-mid p-5 text-white">
          <p className="text-2xl" aria-hidden="true">📞</p>
          <h2 className="mt-1 font-display text-lg font-extrabold">Talk for real</h2>
          <p className="mt-1 text-sm text-chefi-soft">Call, text or WhatsApp from any profile, or plan a meet-up from the chat. {pro ? 'Kitchens show their number on their page.' : 'Cooks share their number when they apply or connect.'}</p>
        </Card>
      </div></aside>
    </div>
  )
}
