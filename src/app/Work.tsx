import { useState, type FormEvent } from 'react'
import { btn, Spatula, confettiFrom } from '../ui'
import { MiniRating } from '../sections/Hero'
import {
  CONTRACTS, SKILLS, PERKS, TRIAL_VACANCIES, checklist, strength, filterJobs, filterTalent, openVacancies, payLabel, connectionCount, badges, level,
  type Contract, type Job, type User, type AppStatus,
} from './logic'
import { useStore, me, userById, apply, postJob, setJobOpen, setAppStatus, go } from './store'
import { Avatar, Banner, Card, Contact, Icon, SampleTag, ResumeLink, ago, chip, input, label } from './kit'
import { NotFound } from './Shell'
import { BadgesCard } from './Feed'

/* ---------- Side cards shared by both homes ---------- */

export function ProfileMini({ u }: { u: User }) {
  const s = useStore()
  const st = strength(u)
  return (
    <Card className="overflow-hidden">
      <Banner role={u.role} />
      <div className="relative -mt-8 px-5 pb-5">
        <a href={`#p-${u.id}`} className="block"><Avatar u={u} size="h-16 w-16 text-xl" ring /></a>
        <a href={`#p-${u.id}`} className="mt-2 block font-display text-lg font-bold hover:underline">{u.name}</a>
        <p className="text-sm text-chefi-ink/70">{u.role === 'pro' ? u.headline || 'Add your role' : u.kind || 'Restaurant'} · {u.city}</p>
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm"><span className="rounded-md bg-chefi-wash px-2 py-0.5 text-xs font-semibold text-chefi">{level(s, u).name}</span><span className="text-chefi-ink/60">{badges(s, u).filter(b => b.earned).length}/{badges(s, u).length} badges</span></p>
        <p className="mt-2 text-sm"><b>{connectionCount(s, u.id)}</b> {connectionCount(s, u.id) === 1 ? 'connection' : 'connections'}</p>
        <div className="mt-4">
          <div className="flex justify-between text-sm font-semibold"><span>Profile strength</span><span>{st}%</span></div>
          <div className="mt-1.5 h-2 rounded-full bg-chefi-wash"><div className="h-full rounded-full bg-chefi transition-[width]" style={{ width: `${st}%` }} /></div>
        </div>
        {u.role === 'pro'
          ? <p className="mt-4 text-sm">{u.resume ? <span className="font-semibold text-chefi">Résumé uploaded ✓</span> : <a href="#me" className="font-semibold text-chefi underline">Upload your résumé</a>}</p>
          : <p className="mt-4 rounded-xl bg-chefi-wash p-3 text-sm"><b>Free trial</b> · {openVacancies(s, u.id)} of {TRIAL_VACANCIES} vacancies open</p>}
      </div>
    </Card>
  )
}

export function Checklist({ u }: { u: User }) {
  const items = checklist(u)
  if (items.every(i => i.done)) return null
  return (
    <Card className="p-5">
      <h2 className="font-display text-lg font-bold">Finish your profile</h2>
      <p className="text-sm text-chefi-ink/70">Complete profiles get contacted first.</p>
      <ul className="mt-3 space-y-2">
        {items.map(i => (
          <li key={i.label}>
            <a href="#me" className={`flex items-center gap-2 text-sm font-semibold ${i.done ? 'text-chefi-ink/45 line-through' : 'text-chefi hover:underline'}`}>
              <span className={`grid h-5 w-5 place-items-center rounded-full ${i.done ? 'bg-chefi text-white' : 'ring-2 ring-chefi/30'}`}>{i.done && <Icon name="check" className="h-3.5 w-3.5" />}</span>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </Card>
  )
}

const statusColor: Record<AppStatus, string> = {
  Sent: 'bg-chefi-wash text-chefi', Viewed: 'bg-chefi-wash text-chefi', Interview: 'bg-chefi-soft text-chefi-deep', Hired: 'bg-chefi text-white', Declined: 'bg-chefi-ink/10 text-chefi-ink/70',
}

/* ---------- Job card (feed row) ---------- */

export function JobRow({ j, applied, preview = false }: { j: Job; applied?: AppStatus; preview?: boolean }) {
  const r = userById(j.restaurantId)
  if (!r) return null
  const Tag = preview ? 'div' : 'a'
  return (
    <Tag href={preview ? undefined : `#job-${j.id}`} className="flex gap-4 border-b border-chefi/10 p-5 transition-colors last:border-0 hover:bg-chefi-wash/60">
      <Avatar u={r} />
      <div className="min-w-0 flex-1">
        <p className="font-display text-lg font-bold text-chefi">{j.role} {Date.now() - j.createdAt < 86_400_000 && <span className="ml-1 rounded-md bg-chefi px-1.5 py-0.5 align-middle font-sans text-[11px] font-semibold text-white">New</span>}</p>
        <p className="text-chefi-ink/80">{r.name} · {r.city} {r.sample && <SampleTag />}</p>
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold">
          <span className="rounded-md bg-chefi px-2 py-1 text-white">{j.pay ? payLabel(j) : 'Add the pay'}</span>
          <span className="rounded-md bg-chefi-wash px-2 py-1 text-chefi">{j.schedule}</span>
          <span className="rounded-md bg-chefi-wash px-2 py-1 text-chefi">{j.contract}</span>
          {j.perks.map(k => <span key={k} className="rounded-md border border-chefi/15 px-2 py-1 text-chefi-ink/75">{k}</span>)}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-chefi-ink/60">
          {r.rating ? <MiniRating value={r.rating} /> : <span>No spatula ratings yet</span>}
          <span>{ago(j.createdAt)}</span>
          {applied && <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusColor[applied]}`}>Applied · {applied}</span>}
        </div>
      </div>
    </Tag>
  )
}

/* ---------- Professional home: job feed ---------- */

export function ProHome() {
  const s = useStore()
  const u = me(s)!
  const [q, setQ] = useState('')
  const [contract, setContract] = useState<Contract | ''>('')
  const [minPay, setMinPay] = useState(0)
  const [minRating, setMinRating] = useState(0)
  const jobs = filterJobs(s, { q, contract, minPay, minRating })
  const myApps = s.apps.filter(a => a.proId === u.id)

  return (
    <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)_300px]">
      <aside className="hidden lg:block"><div className="sticky top-22"><ProfileMini u={u} /></div></aside>
      <section aria-labelledby="feed-h">
        <Card className="p-5">
          <h1 id="feed-h" className="font-display text-2xl font-bold">Jobs for you</h1>
          <p className="text-sm text-chefi-ink/70">Every post shows the pay, hours and role. That’s the Chefi Transparency Standard.</p>
          <label className="relative mt-4 block">
            <span className="sr-only">Search jobs</span>
            <Icon name="search" className="absolute top-3 left-3.5 h-6 w-6 text-chefi-ink/40" />
            <input className={`${input} pl-12`} value={q} onChange={e => setQ(e.target.value)} placeholder="Search role, restaurant or city" />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {CONTRACTS.map(c => <button key={c} aria-pressed={contract === c} onClick={() => setContract(contract === c ? '' : c)} className={chip(contract === c)}>{c}</button>)}
            <button aria-pressed={!!minPay} onClick={() => setMinPay(minPay ? 0 : 1_800_000)} className={chip(!!minPay)}>COP 1.8M+ / month</button>
            <button aria-pressed={!!minRating} onClick={() => setMinRating(minRating ? 0 : 4.5)} className={chip(!!minRating)}>4.5+ spatulas</button>
          </div>
        </Card>
        <Card className="mt-4">
          {jobs.length ? jobs.map(j => <JobRow key={j.id} j={j} applied={myApps.find(a => a.jobId === j.id)?.status} />)
            : <p className="p-8 text-center text-chefi-ink/70">No jobs match those filters yet. Try removing one.</p>}
        </Card>
      </section>
      <aside className="space-y-4">
        <div className="lg:hidden"><ProfileMini u={u} /></div>
        <Checklist u={u} />
        <Card className="p-5">
          <h2 className="font-display text-lg font-bold">Your applications</h2>
          {myApps.length ? (
            <ul className="mt-3 space-y-3">
              {myApps.slice().reverse().map(a => {
                const j = s.jobs.find(x => x.id === a.jobId)
                const r = j && userById(j.restaurantId)
                return j && r ? (
                  <li key={a.id}><a href={`#job-${j.id}`} className="flex items-center justify-between gap-2 hover:underline">
                    <span className="min-w-0 text-sm"><b className="block truncate">{j.role}</b><span className="text-chefi-ink/60">{r.name}</span></span>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${statusColor[a.status]}`}>{a.status}</span>
                  </a></li>
                ) : null
              })}
            </ul>
          ) : <p className="mt-2 text-sm text-chefi-ink/70">Apply in one tap. Your profile and résumé go straight to the restaurant.</p>}
        </Card>
      </aside>
    </div>
  )
}

/* ---------- Restaurant home: vacancies + talent search ---------- */

export function RestaurantHome() {
  const s = useStore()
  const u = me(s)!
  const [tab, setTab] = useState<'jobs' | 'talent'>('jobs')
  const [q, setQ] = useState('')
  const [skill, setSkill] = useState('')
  const [contract, setContract] = useState<Contract | ''>('')
  const mine = s.jobs.filter(j => j.restaurantId === u.id)
  const talent = filterTalent(s, { q, skill, contract })
  const recent = s.apps.filter(a => mine.some(j => j.id === a.jobId)).sort((a, b) => b.createdAt - a.createdAt)

  return (
    <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)_300px]">
      <aside className="hidden lg:block"><div className="sticky top-22"><ProfileMini u={u} /></div></aside>
      <section>
        <Card className="p-2">
          <div role="tablist" className="grid grid-cols-2 gap-1">
            {(['jobs', 'talent'] as const).map(t => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                className={`h-12 rounded-xl font-bold ${tab === t ? 'bg-chefi text-white' : 'text-chefi hover:bg-chefi-wash'}`}>
                {t === 'jobs' ? 'Your vacancies' : 'Find talent'}
              </button>
            ))}
          </div>
        </Card>

        {tab === 'jobs' ? (
          <Card className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-chefi/10 p-5">
              <h1 className="font-display text-2xl font-bold">Your vacancies</h1>
              <a href="#post" className={`${btn.base} ${btn.primary} h-11`}><Icon name="plus" className="h-5 w-5" /> Post a vacancy</a>
            </div>
            {mine.length ? mine.map(j => {
              const n = s.apps.filter(a => a.jobId === j.id).length
              return (
                <a key={j.id} href={`#job-${j.id}`} className="flex items-center justify-between gap-4 border-b border-chefi/10 p-5 last:border-0 hover:bg-chefi-wash/60">
                  <span className="min-w-0">
                    <b className="block font-display text-lg text-chefi">{j.role}</b>
                    <span className="text-sm text-chefi-ink/70">{payLabel(j)} · {j.schedule}</span>
                  </span>
                  <span className="shrink-0 text-right text-sm">
                    <b className="block text-lg">{n}</b>{n === 1 ? 'applicant' : 'applicants'}
                    {!j.open && <span className="mt-1 block rounded-full bg-chefi-ink/10 px-2 text-xs font-bold">Closed</span>}
                  </span>
                </a>
              )
            }) : (
              <div className="p-8 text-center">
                <Spatula className="mx-auto h-14 w-auto text-chefi" />
                <p className="mt-3 font-semibold">No vacancies yet.</p>
                <p className="text-sm text-chefi-ink/70">Post your first one in a minute. Your trial includes {TRIAL_VACANCIES}.</p>
              </div>
            )}
          </Card>
        ) : null}
        {tab === 'jobs' && (
          <Card className="mt-4 p-5">
            <h2 className="font-display text-xl font-bold">Recent applicants</h2>
            {recent.length ? (
              <ul className="mt-3 divide-y divide-chefi/10">
                {recent.map(a => {
                  const p = userById(a.proId, s)
                  const j = s.jobs.find(x => x.id === a.jobId)
                  return p && j ? (
                    <li key={a.id}><a href={`#job-${j.id}`} className="flex items-center gap-3 py-3 hover:bg-chefi-wash/60">
                      <Avatar u={p} size="h-11 w-11 text-sm" />
                      <span className="min-w-0 flex-1"><b className="block truncate">{p.name}</b><span className="block truncate text-sm text-chefi-ink/60">{p.headline} · applied to {j.role} · {ago(a.createdAt)}</span></span>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${statusColor[a.status]}`}>{a.status}</span>
                    </a></li>
                  ) : null
                })}
              </ul>
            ) : <p className="mt-2 text-sm text-chefi-ink/70">When cooks apply, they show up here with their résumé and phone.</p>}
          </Card>
        )}
        {tab === 'talent' && (
          <>
            <Card className="mt-4 p-5">
              <h1 className="font-display text-2xl font-bold">Find talent</h1>
              <label className="relative mt-4 block">
                <span className="sr-only">Search professionals</span>
                <Icon name="search" className="absolute top-3 left-3.5 h-6 w-6 text-chefi-ink/40" />
                <input className={`${input} pl-12`} value={q} onChange={e => setQ(e.target.value)} placeholder="Search role, skill or city" />
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                {CONTRACTS.map(c => <button key={c} aria-pressed={contract === c} onClick={() => setContract(contract === c ? '' : c)} className={chip(contract === c)}>{c}</button>)}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {SKILLS.map(k => <button key={k} aria-pressed={skill === k} onClick={() => setSkill(skill === k ? '' : k)} className={chip(skill === k)}>{k}</button>)}
              </div>
            </Card>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {talent.map(p => (
                <Card key={p.id} className="flex flex-col overflow-hidden">
                  <Banner role="pro" />
                  <div className="relative -mt-8 flex flex-1 flex-col px-5 pb-5">
                    <Avatar u={p} size="h-16 w-16 text-xl" ring />
                    <a href={`#p-${p.id}`} className="mt-2 font-display text-lg font-bold hover:underline">{p.name} {p.sample && <SampleTag />}</a>
                    <p className="text-sm text-chefi-ink/70">{p.headline || 'Professional'} · {p.years} {p.years === 1 ? 'year' : 'years'} · {p.city}</p>
                    <p className="mt-2 flex flex-wrap gap-1">{p.skills.slice(0, 4).map(k => <span key={k} className="rounded-md bg-chefi-wash px-2 py-0.5 text-xs font-semibold text-chefi">{k}</span>)}</p>
                    <div className="mt-auto flex gap-2 pt-4">
                      <a href={`#p-${p.id}`} className={`${btn.base} ${btn.outline} h-10 flex-1 px-3`}>Profile</a>
                      <a href={`#chat-${p.id}`} className={`${btn.base} ${btn.primary} h-10 flex-1 px-3`}>Message</a>
                    </div>
                    <div className="mt-3 border-t border-chefi/10 pt-3"><Contact u={p} compact /></div>
                  </div>
                </Card>
              ))}
              {!talent.length && <Card className="p-8 text-center text-chefi-ink/70 sm:col-span-2">Nobody matches yet. Try fewer filters.</Card>}
            </div>
          </>
        )}
      </section>
      <aside className="space-y-4">
        <div className="lg:hidden"><ProfileMini u={u} /></div>
        <Checklist u={u} />
        <Card className="p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Spatula className="h-6 w-auto text-chefi-soft" stroke="#0C198D" /> Spatula Rating</h2>
          <p className="mt-1 text-sm text-chefi-ink/70">Your rating appears after verified hires have worked with you for 15 days. Treat your crew well and it shows.</p>
        </Card>
        <BadgesCard u={u} />
      </aside>
    </div>
  )
}

/* ---------- Job detail ---------- */

export function JobView({ id }: { id: string }) {
  const s = useStore()
  const u = me(s)!
  const j = s.jobs.find(x => x.id === id)
  const r = j && userById(j.restaurantId, s)
  if (!j || !r) return <NotFound />
  const owner = u.id === r.id
  const myApp = s.apps.find(a => a.jobId === j.id && a.proId === u.id)
  const applicants = s.apps.filter(a => a.jobId === j.id)
  const similar = filterJobs(s, { q: '', contract: '', minPay: 0, minRating: 0 })
    .filter(x => x.id !== j.id && (x.contract === j.contract || userById(x.restaurantId, s)?.city === r.city)).slice(0, 3)

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="p-6 sm:p-8">
        <a href="#jobs" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-chefi hover:underline"><Icon name="back" className="h-4 w-4" /> All jobs</a>
        <div className="flex items-center gap-4">
          <Avatar u={r} size="h-16 w-16 text-xl" />
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">{j.role}</h1>
            <a href={`#p-${r.id}`} className="font-semibold text-chefi hover:underline">{r.name}</a> <span className="text-chefi-ink/60">· {r.city} · {ago(j.createdAt)}</span> {r.sample && <SampleTag />}
          </div>
        </div>
        {!j.open && <p className="mt-4 rounded-xl bg-chefi-ink/10 px-4 py-2 font-semibold">This vacancy is closed.</p>}
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          {[['Pay', payLabel(j)], ['Schedule', j.schedule], ['Contract', j.contract], ['Workplace rating', r.rating ? `${r.rating} spatulas` : 'No ratings yet']].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-chefi-wash p-4"><dt className="text-sm font-semibold text-chefi-ink/60">{k}</dt><dd className="font-bold">{v}</dd></div>
          ))}
        </dl>
        <h2 className="mt-6 font-display text-lg font-bold">The role</h2>
        <p className="mt-1 whitespace-pre-line text-chefi-ink/80">{j.duties}</p>
        {j.perks.length > 0 && (
          <>
            <h2 className="mt-6 font-display text-lg font-bold">Perks</h2>
            <ul className="mt-2 flex flex-wrap gap-2">{j.perks.map(k => <li key={k} className="inline-flex items-center gap-1.5 rounded-lg bg-chefi-wash px-3 py-1.5 text-sm font-semibold text-chefi"><Icon name="check" className="h-4 w-4" /> {k}</li>)}</ul>
          </>
        )}
        <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-chefi/15 px-3 py-1.5 text-sm font-semibold text-chefi"><Icon name="check" className="h-4 w-4" /> Pay, hours and role shown up front</p>
      </Card>

      <div className="space-y-4">
        {u.role === 'pro' && (
          <Card className="p-5">
            {myApp ? (
              <>
                <p className="font-display text-lg font-bold">You applied ✓</p>
                <p className="text-sm text-chefi-ink/70">Status: <b>{myApp.status}</b>. The restaurant got your profile{u.resume ? ' and résumé' : ''}.</p>
              </>
            ) : j.open ? (
              <>
                <button onClick={e => { apply(j.id, u.id); confettiFrom(e) }} className={`${btn.base} ${btn.primary} w-full`}>Apply in one tap</button>
                <p className="mt-2 text-xs text-chefi-ink/60">{u.resume ? 'Sends your profile and résumé.' : 'Sends your profile. Tip: upload a résumé first in Profile.'}</p>
              </>
            ) : null}
            <a href={`#chat-${r.id}`} className={`${btn.base} ${btn.outline} mt-3 w-full`}><Icon name="chat" className="h-5 w-5" /> Message {r.name}</a>
            <div className="mt-4 border-t border-chefi/10 pt-4"><Contact u={r} /></div>
          </Card>
        )}

        {owner && (
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Applicants ({applicants.length})</h2>
              <button onClick={() => setJobOpen(j.id, !j.open)} className="text-sm font-semibold text-chefi underline">{j.open ? 'Close vacancy' : 'Reopen'}</button>
            </div>
            {applicants.length ? (
              <ul className="mt-3 space-y-4">
                {applicants.map(a => {
                  const p = userById(a.proId, s)
                  return p ? (
                    <li key={a.id} className="rounded-xl ring-1 ring-chefi/10 p-3">
                      <a href={`#p-${p.id}`} className="flex items-center gap-3 hover:underline">
                        <Avatar u={p} size="h-10 w-10 text-sm" />
                        <span className="min-w-0"><b className="block truncate">{p.name}</b><span className="text-sm text-chefi-ink/60">{p.headline} · {p.years} yrs</span></span>
                      </a>
                      {p.resume && <div className="mt-2"><ResumeLink userId={p.id} file={p.resume} /></div>}
                      <div className="mt-3 flex items-center gap-2">
                        <label className="sr-only" htmlFor={`st-${a.id}`}>Status</label>
                        <select id={`st-${a.id}`} value={a.status} onChange={e => setAppStatus(a.id, e.target.value as AppStatus)}
                          className="h-10 flex-1 rounded-lg border border-chefi/25 bg-white px-2 text-sm font-semibold">
                          {(['Sent', 'Viewed', 'Interview', 'Hired', 'Declined'] as const).map(x => <option key={x}>{x}</option>)}
                        </select>
                        <a href={`#chat-${p.id}`} className={`${btn.base} ${btn.primary} h-10 px-4`}>Message</a>
                      </div>
                      <div className="mt-3"><Contact u={p} compact /></div>
                    </li>
                  ) : null
                })}
              </ul>
            ) : <p className="mt-2 text-sm text-chefi-ink/70">No applicants yet. Share the post or search talent.</p>}
          </Card>
        )}

        <Card className="p-5">
          <a href={`#p-${r.id}`} className="flex items-center gap-3">
            <Avatar u={r} />
            <span><b className="block hover:underline">{r.name}</b><span className="text-sm text-chefi-ink/60">{r.kind}</span></span>
          </a>
          {r.about && <p className="mt-3 text-sm text-chefi-ink/80">{r.about}</p>}
        </Card>

        {similar.length > 0 && (
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold">Similar jobs</h2>
            <ul className="mt-3 space-y-3">
              {similar.map(x => {
                const xr = userById(x.restaurantId, s)!
                return <li key={x.id}><a href={`#job-${x.id}`} className="group flex items-center gap-3"><Avatar u={xr} size="h-10 w-10 text-xs" /><span className="min-w-0"><b className="block truncate group-hover:underline">{x.role}</b><span className="block truncate text-xs text-chefi-ink/60">{xr.name} · {payLabel(x)}</span></span></a></li>
              })}
            </ul>
          </Card>
        )}
      </div>
    </div>
  )
}

/* ---------- Post a vacancy (Transparency Standard enforced) ---------- */

export function PostJob() {
  const s = useStore()
  const u = me(s)!
  const [f, setF] = useState({ role: '', pay: '', payUnit: 'month' as Job['payUnit'], schedule: '', contract: 'Full-time' as Contract, duties: '' })
  const [perks, setPerks] = useState<string[]>([])
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const pay = Number(f.pay.replace(/[^\d]/g, ''))
    if (!f.role.trim() || !f.schedule.trim() || !f.duties.trim()) return setErr('Role, schedule and duties are required on every Chefi post.')
    if (!pay || pay < 10_000) return setErr('Add the real pay in COP. Posts without pay are not allowed.')
    const problem = postJob({ restaurantId: u.id, role: f.role.trim().slice(0, 60), pay, payUnit: f.payUnit, schedule: f.schedule.trim().slice(0, 60), contract: f.contract, duties: f.duties.trim().slice(0, 1500), perks })
    if (problem) return setErr(problem)
    go('jobs')
  }

  const preview: Job = {
    id: 'preview', restaurantId: u.id, role: f.role.trim() || 'Your role', pay: Number(f.pay.replace(/[^\d]/g, '')) || 0, payUnit: f.payUnit,
    schedule: f.schedule.trim() || 'Schedule', contract: f.contract, duties: f.duties, perks, open: true, createdAt: Date.now(),
  }

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Card className="p-6 sm:p-8">
        <h1 className="font-display text-3xl font-bold tracking-tight">Post a vacancy</h1>
        <p className="mt-2 rounded-xl bg-chefi-wash px-4 py-3 text-sm font-semibold text-chefi">Transparency Standard: every Chefi post shows the official pay, working hours and job function.</p>
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2"><label htmlFor="pj-role" className={label}>Role</label><input id="pj-role" className={input} value={f.role} onChange={set('role')} placeholder="Line cook" /></div>
          <div><label htmlFor="pj-pay" className={label}>Pay (COP)</label><input id="pj-pay" className={input} inputMode="numeric" value={f.pay} onChange={set('pay')} placeholder="1,800,000" /></div>
          <div><label htmlFor="pj-unit" className={label}>Per</label>
            <select id="pj-unit" className={input} value={f.payUnit} onChange={set('payUnit')}><option value="month">Month</option><option value="shift">Shift</option></select></div>
          <div><label htmlFor="pj-sched" className={label}>Schedule</label><input id="pj-sched" className={input} value={f.schedule} onChange={set('schedule')} placeholder="Mon–Fri · 7:00am–3:00pm" /></div>
          <div><label htmlFor="pj-contract" className={label}>Contract</label>
            <select id="pj-contract" className={input} value={f.contract} onChange={set('contract')}>{CONTRACTS.map(c => <option key={c}>{c}</option>)}</select></div>
          <div className="sm:col-span-2"><label htmlFor="pj-duties" className={label}>Job function and duties</label>
            <textarea id="pj-duties" rows={4} className={`${input} h-auto py-3`} value={f.duties} onChange={set('duties')} placeholder="Station, main tasks, who they report to…" /></div>
          <fieldset className="sm:col-span-2">
            <legend className={label}>Perks (optional)</legend>
            <div className="flex flex-wrap gap-2">
              {PERKS.map(k => <button key={k} type="button" aria-pressed={perks.includes(k)} onClick={() => setPerks(perks.includes(k) ? perks.filter(x => x !== k) : [...perks, k])} className={chip(perks.includes(k))}>{k}</button>)}
            </div>
          </fieldset>
          {err && <p className="text-sm font-semibold text-red-700 sm:col-span-2" role="alert">{err}</p>}
          <div className="flex gap-3 sm:col-span-2">
            <button className={`${btn.base} ${btn.primary}`}>Publish vacancy</button>
            <a href="#jobs" className={`${btn.base} ${btn.outline}`}>Cancel</a>
          </div>
        </form>
      </Card>
      <div className="sticky top-22 space-y-3">
        <p className="text-sm font-bold text-chefi-ink/70">Live preview: how cooks will see it</p>
        <Card className="overflow-hidden"><JobRow j={preview} preview /></Card>
        <p className="text-xs text-chefi-ink/60">Posts that show pay up front get more serious applicants. Pay, schedule and duties are required.</p>
      </div>
    </div>
  )
}
