import { Fragment, useRef, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { btn } from '../ui'
import { TAGS, badges, filterJobs, filterTalent, level, payLabel, openVacancies, type Post, type PostTag, type User } from './logic'
import { useStore, me, userById, addPost, like, go, IMAGE_TYPES } from './store'
import { Avatar, Card, Icon, SampleTag, ago, cardCls, useFileUrl } from './kit'
import { PHOTOS } from './photos'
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
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-chefi-ink/70">
        <span className="h-2 w-2 rounded-full bg-chefi" aria-hidden="true" /> {pro ? 'Hiring now' : 'Open to work'}
      </h2>
      <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pt-1 pb-1 [scrollbar-width:thin]">
        {people.map(x => (
          <li key={x.id} className="w-[76px] shrink-0">
            <a href={viewer ? `#p-${x.id}` : '#join-pro'} className="group flex w-full flex-col items-center gap-1.5 text-center">
              <span className="rounded-full p-[2px] ring-2 ring-chefi transition-transform group-hover:scale-105">
                <Avatar u={x} round size="h-14 w-14 text-base" />
              </span>
              <span className="w-full truncate text-xs font-semibold text-chefi-ink">{x.name}</span>
              <span className="w-full truncate text-[11px] text-chefi-ink/55">{pro ? `${openVacancies(s, x.id)} open · ${x.city}` : x.headline}</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/* ---------- Composer: text, type and an optional photo ---------- */

function Composer({ u }: { u: User }) {
  const [text, setText] = useState('')
  const [tag, setTag] = useState<PostTag>(u.role === 'pro' ? 'dish' : 'hiring')
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const pick = (f?: File) => {
    if (!f) return
    if (!IMAGE_TYPES.includes(f.type)) return setErr('Add a JPG, PNG or WebP photo.')
    if (photo) URL.revokeObjectURL(photo.url)
    setPhoto({ file: f, url: URL.createObjectURL(f) })
    setErr('')
  }
  const clearPhoto = () => { if (photo) URL.revokeObjectURL(photo.url); setPhoto(null); if (fileRef.current) fileRef.current.value = '' }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const problem = await addPost(u.id, text, tag, photo?.file)
    setBusy(false)
    if (problem) return setErr(problem)
    setText(''); clearPhoto(); setErr('')
  }

  return (
    <Card className="p-4">
      <form onSubmit={e => void submit(e)}>
        <div className="flex gap-3">
          <Avatar u={u} size="h-11 w-11 text-sm" />
          <label className="flex-1">
            <span className="sr-only">Write a post</span>
            <textarea value={text} onChange={e => setText(e.target.value)} maxLength={500} rows={2}
              placeholder={u.role === 'pro' ? 'Share a dish, a kitchen tip or how your shift went' : 'Share your kitchen, a family meal or who you’re hiring'}
              className="w-full resize-none rounded-xl border border-chefi/15 px-4 py-3 text-[15px] placeholder:text-chefi-ink/40 focus:border-chefi focus:outline-none" />
          </label>
        </div>
        {photo && (
          <div className="relative mt-3 overflow-hidden rounded-xl">
            <img src={photo.url} alt="Your photo preview" className="max-h-72 w-full object-cover" />
            <button type="button" onClick={clearPhoto} aria-label="Remove photo" className="absolute top-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-chefi-ink shadow hover:bg-white"><Icon name="x" className="h-5 w-5" /></button>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-1 sm:pl-14" role="radiogroup" aria-label="Post type">
          {(Object.keys(TAGS) as PostTag[]).map(k => (
            <button key={k} type="button" role="radio" aria-checked={tag === k} onClick={() => setTag(k)}
              className={`h-8 rounded-lg px-2.5 text-sm font-semibold ${tag === k ? 'bg-chefi-wash text-chefi' : 'text-chefi-ink/60 hover:bg-chefi-wash/60'}`}>{TAGS[k]}</button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-chefi/[.08] pt-3">
          <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-chefi hover:bg-chefi-wash">
            <Icon name="image" className="h-5 w-5" /> Add photo
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => pick(e.target.files?.[0])} />
          </label>
          <button disabled={busy} className={`${btn.base} ${btn.primary} ml-auto h-10 px-6 disabled:opacity-60`}>{busy ? 'Posting…' : 'Post'}</button>
        </div>
        {err && <p className="mt-2 text-sm font-semibold text-red-700" role="alert">{err}</p>}
      </form>
    </Card>
  )
}

/* ---------- One post ---------- */

function PostPhoto({ p, by }: { p: Post; by: string }) {
  const stock = PHOTOS[p.id]
  const { url } = useFileUrl(!stock && p.photo ? 'post:' + p.id : null)
  const src = stock ?? url
  if (!src) return null
  return <img src={src} alt={`Photo shared by ${by}`} loading="lazy" className="mt-3 aspect-[4/3] w-full bg-chefi-wash object-cover sm:aspect-[3/2]" />
}

export function PostCard({ p }: { p: Post }) {
  const s = useStore()
  const viewer = me(s)
  const a = userById(p.author, s)
  if (!a) return null
  const liked = !!(viewer && p.reacts[viewer.id])
  const likes = Object.keys(p.reacts).length
  const href = viewer ? `#p-${a.id}` : '#join-pro'
  return (
    <motion.article initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`overflow-hidden ${cardCls}`}>
      <header className="flex items-center gap-3 px-4 pt-4">
        <a href={href}><Avatar u={a} size="h-11 w-11 text-sm" /></a>
        <div className="min-w-0 flex-1 leading-tight">
          <a href={href} className="font-semibold text-chefi-ink hover:underline">{a.name}</a> {a.sample && <SampleTag />}
          <p className="mt-0.5 truncate text-[13px] text-chefi-ink/55">{a.role === 'pro' ? a.headline : a.kind} · {a.city} · {ago(p.at)}</p>
        </div>
        <span className="shrink-0 text-xs font-semibold text-chefi">{TAGS[p.tag]}</span>
      </header>
      {p.text && <p className="px-4 pt-3 text-[15px] leading-relaxed whitespace-pre-line text-chefi-ink/90">{p.text}</p>}
      <PostPhoto p={p} by={a.name} />
      <div className="flex items-center justify-between px-4 pt-3 text-[13px] text-chefi-ink/55">
        <span>{likes ? `${likes} ${likes === 1 ? 'like' : 'likes'}` : ''}</span>
        {p.tag === 'hiring' && a.role === 'restaurant' && <a href={href} className="font-semibold text-chefi hover:underline">See vacancies</a>}
      </div>
      <div className="mt-2 flex items-center gap-1 border-t border-chefi/[.08] px-2 py-1.5">
        <motion.button whileTap={{ scale: 1.15 }} aria-pressed={liked} onClick={() => (viewer ? like(p.id, viewer.id) : go('join-pro'))}
          className={`inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${liked ? 'text-chefi' : 'text-chefi-ink/60 hover:bg-chefi-wash'}`}>
          <Icon name="heart" className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} /> Like
        </motion.button>
        {viewer && viewer.id !== a.id && (
          <a href={`#chat-${a.id}`} className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-chefi-ink/60 hover:bg-chefi-wash"><Icon name="chat" className="h-5 w-5" /> Message</a>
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
        <h2 className="font-display text-lg font-bold">Badges</h2>
        <span className="rounded-md bg-chefi-wash px-2 py-0.5 text-xs font-semibold text-chefi">{lv.name}</span>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-chefi-wash" role="progressbar" aria-valuenow={lv.earned} aria-valuemin={0} aria-valuemax={lv.total} aria-label="Badges unlocked">
        <div className="h-full rounded-full bg-chefi transition-[width]" style={{ width: `${(lv.earned / lv.total) * 100}%` }} />
      </div>
      <p className="mt-1.5 text-xs text-chefi-ink/55">{lv.earned} of {lv.total} unlocked</p>
      <ul className="mt-4 space-y-2.5">
        {badges(s, u).map(b => (
          <li key={b.label} className="flex items-center gap-3">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${b.earned ? 'bg-chefi text-white' : 'bg-chefi-wash text-chefi/40'}`}>
              <Icon name={b.earned ? b.icon : 'lock'} className="h-4.5 w-4.5" />
            </span>
            <span className="min-w-0 text-sm leading-tight">
              <b className={`block font-semibold ${b.earned ? 'text-chefi-ink' : 'text-chefi-ink/50'}`}>{b.label}</b>
              {!b.earned && self && <span className="text-xs text-chefi-ink/50">{b.hint}</span>}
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
          <p className="border-b border-chefi/[.08] px-5 pt-4 pb-3 text-xs font-semibold tracking-wide text-chefi uppercase">Recommended job{userById(j.restaurantId, s)?.city === u.city ? ` in ${u.city}` : ''}</p>
          <JobRow j={j} />
        </Card>
      )
    }
    const p = talent[i]
    return p && (
      <Card className="p-5">
        <p className="text-xs font-semibold tracking-wide text-chefi uppercase">Open to work{p.city === u.city ? ` in ${u.city}` : ''}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Avatar u={p} size="h-14 w-14 text-lg" />
          <div className="min-w-0 flex-1">
            <a href={`#p-${p.id}`} className="font-display text-lg font-bold hover:underline">{p.name}</a> {p.sample && <SampleTag />}
            <p className="text-sm text-chefi-ink/65">{p.headline} · {p.years} yrs · {p.city}</p>
            <p className="mt-1.5 flex flex-wrap gap-1">{p.skills.slice(0, 3).map(k => <span key={k} className="rounded-md bg-chefi-wash px-2 py-0.5 text-xs font-semibold text-chefi">{k}</span>)}</p>
          </div>
          <a href={`#chat-${p.id}`} className={`${btn.base} ${btn.primary} h-10 px-4`}>Message</a>
        </div>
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
        <p className="py-4 text-center text-sm text-chefi-ink/45">You’re all caught up</p>
      </section>
      <aside className="hidden lg:block"><div className="sticky top-22 space-y-4">
        {pro ? (
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold">Jobs for you</h2>
            <ul className="mt-3 space-y-3">
              {jobs.slice(0, 4).map(j => {
                const r = userById(j.restaurantId, s)!
                return (
                  <li key={j.id}><a href={`#job-${j.id}`} className="group flex items-center gap-3">
                    <Avatar u={r} size="h-10 w-10 text-xs" />
                    <span className="min-w-0"><b className="block truncate font-semibold group-hover:underline">{j.role}</b><span className="block truncate text-xs text-chefi-ink/55">{r.name} · {payLabel(j)}</span></span>
                  </a></li>
                )
              })}
            </ul>
            <a href="#jobs" className="mt-4 inline-block text-sm font-semibold text-chefi hover:underline">See all {jobs.length} jobs</a>
          </Card>
        ) : (
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold">Your vacancies</h2>
            {mine.length ? (
              <ul className="mt-3 space-y-3">
                {mine.map(j => {
                  const n = s.apps.filter(a => a.jobId === j.id).length
                  return <li key={j.id}><a href={`#job-${j.id}`} className="flex justify-between gap-2 hover:underline"><b className="truncate font-semibold">{j.role}</b><span className="shrink-0 rounded-md bg-chefi-wash px-2 text-xs font-semibold leading-6 text-chefi">{n} {n === 1 ? 'applicant' : 'applicants'}</span></a></li>
                })}
              </ul>
            ) : <p className="mt-2 text-sm text-chefi-ink/65">No open vacancies yet.</p>}
            <a href="#jobs" className="mt-4 inline-block text-sm font-semibold text-chefi hover:underline">Manage hiring</a>
          </Card>
        )}
        <Checklist u={u} />
        <div className="rounded-2xl bg-chefi p-5 text-white">
          <Icon name="phone" className="h-6 w-6 text-chefi-soft" />
          <h2 className="mt-2 font-display text-lg font-bold">Call, text or meet</h2>
          <p className="mt-1 text-sm text-chefi-soft">Every profile has call, text and WhatsApp buttons, and you can plan a meet-up from the chat. {pro ? 'Kitchens show their number on their page.' : 'Cooks share their number when they apply or connect.'}</p>
        </div>
      </div></aside>
    </div>
  )
}
