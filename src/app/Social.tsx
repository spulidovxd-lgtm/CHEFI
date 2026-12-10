import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { btn } from '../ui'
import { MiniRating } from '../sections/Hero'
import { CONTRACTS, SKILLS, connectionBetween, connectionCount, normalizePhone, payLabel, phoneLabel, threads, type Contract, type Experience, type Message, type User } from './logic'
import {
  useStore, me, userById, updateUser, connect, acceptConnection, removeConnection, send, sendMeet, markRead,
  saveResume, saveAvatar, removeResume, RESUME_MAX, go,
} from './store'
import { Avatar, Banner, Card, Contact, Icon, SampleTag, ResumeLink, chip, input, label, ago, time } from './kit'
import { BadgesCard, PostCard } from './Feed'
import { ProfileMini } from './Work'
import { NotFound } from './Shell'

/* ---------- Connect button: Connect → Pending → Accept → Connected ---------- */

function ConnectButton({ other }: { other: User }) {
  const s = useStore()
  const u = me(s)!
  const c = connectionBetween(s, u.id, other.id)
  const cls = `${btn.base} h-11`
  if (!c) return <button onClick={() => connect(u.id, other.id)} className={`${cls} ${btn.primary}`}><Icon name="plus" className="h-5 w-5" /> Connect</button>
  if (c.accepted) return <span className={`${cls} ${btn.outline} cursor-default`}><Icon name="check" className="h-5 w-5" /> Connected</span>
  if (c.to === u.id) return <button onClick={() => acceptConnection(c.id)} className={`${cls} ${btn.primary}`}>Accept request</button>
  return <button onClick={() => removeConnection(c.id)} className={`${cls} ${btn.outline}`} title="Withdraw request">Pending</button>
}

/* ---------- Public profile ---------- */

export function ProfileView({ id }: { id: string }) {
  const s = useStore()
  const u = me(s)!
  const p = userById(id, s)
  if (!p) return <NotFound />
  const self = p.id === u.id
  const jobs = s.jobs.filter(j => j.restaurantId === p.id && j.open)
  const canSeeResume = self || u.role === 'restaurant'
  const posts = s.posts.filter(x => x.author === p.id).sort((a, b) => b.at - a.at).slice(0, 2)

  return (
    <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        <Card className="overflow-hidden">
          <Banner role={p.role} className="h-36 sm:h-44" />
          <div className="px-6 pb-6">
            <div className="relative -mt-14"><Avatar u={p} size="h-28 w-28 text-3xl" ring /></div>
            <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold tracking-tight">{p.name} {p.sample && <SampleTag />}</h1>
                <p className="text-lg text-chefi-ink/80">{p.role === 'pro' ? `${p.headline || 'Professional'} · ${p.years} ${p.years === 1 ? 'year' : 'years'} in kitchens` : p.kind || 'Restaurant'}</p>
                <p className="mt-1 flex items-center gap-1 text-chefi-ink/60"><Icon name="pin" className="h-4 w-4" /> {p.city} · <b className="text-chefi">{connectionCount(s, p.id)} {connectionCount(s, p.id) === 1 ? 'connection' : 'connections'}</b></p>
                {p.role === 'pro' && p.availability.length > 0 && <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-chefi-wash px-3 py-1 text-sm font-semibold text-chefi"><span className="h-2 w-2 rounded-full bg-chefi" aria-hidden="true" /> Open to work · {p.availability.join(', ')}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {self ? <a href="#me" className={`${btn.base} ${btn.primary} h-11`}>Edit profile</a> : (
                  <>
                    <ConnectButton other={p} />
                    <a href={`#chat-${p.id}`} className={`${btn.base} ${btn.outline} h-11`}><Icon name="chat" className="h-5 w-5" /> Message</a>
                  </>
                )}
              </div>
            </div>
            {!self && <div className="mt-5 rounded-2xl bg-chefi-wash/70 p-4"><p className="mb-1 text-xs font-bold tracking-wide text-chefi uppercase">Phone</p><Contact u={p} /></div>}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-xl font-bold">About</h2>
          <p className="mt-2 whitespace-pre-line text-chefi-ink/80">{p.about || (self ? 'Tell kitchens about yourself in Edit profile.' : 'No description yet.')}</p>
        </Card>

        {p.role === 'pro' ? (
          <>
            <Card className="p-6">
              <h2 className="font-display text-xl font-bold">Experience</h2>
              {p.experience.length ? (
                <ul className="mt-3 space-y-4">
                  {p.experience.map((x, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-chefi-wash text-chefi"><Icon name="jobs" /></span>
                      <span><b className="block">{x.role}</b><span className="text-chefi-ink/70">{x.place} · {x.years} {x.years === 1 ? 'year' : 'years'}</span></span>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-2 text-chefi-ink/60">No experience added yet.</p>}
            </Card>
            <Card className="p-6">
              <h2 className="font-display text-xl font-bold">Skills</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {p.skills.length ? p.skills.map(k => <span key={k} className="rounded-lg bg-chefi-wash px-3 py-1.5 text-sm font-semibold text-chefi">{k}</span>)
                  : <p className="text-chefi-ink/60">No skills added yet.</p>}
              </div>
              {p.certs.length > 0 && (
                <>
                  <h3 className="mt-5 font-bold">Certifications</h3>
                  <ul className="mt-2 space-y-1">{p.certs.map(c => <li key={c} className="text-chefi-ink/80">{c} <span className="text-xs text-chefi-ink/50">(verification with training partners is planned)</span></li>)}</ul>
                </>
              )}
            </Card>
          </>
        ) : (
          <Card className="p-6">
            <h2 className="font-display text-xl font-bold">Open vacancies</h2>
            {jobs.length ? (
              <ul className="mt-3 divide-y divide-chefi/10">
                {jobs.map(j => (
                  <li key={j.id}><a href={`#job-${j.id}`} className="flex justify-between gap-3 py-3 hover:underline">
                    <b>{j.role}</b><span className="text-sm text-chefi-ink/70">{payLabel(j)}</span>
                  </a></li>
                ))}
              </ul>
            ) : <p className="mt-2 text-chefi-ink/60">No open vacancies right now.</p>}
          </Card>
        )}

        <Card className="p-6">
          <h2 className="font-display text-xl font-bold">Activity</h2>
          {posts.length ? <div className="mt-3 space-y-4">{posts.map(x => <PostCard key={x.id} p={x} />)}</div>
            : <p className="mt-2 text-chefi-ink/60">{self ? <>No posts yet. <a href="#" className="font-semibold text-chefi underline">Share something on the feed</a>.</> : 'No posts yet.'}</p>}
        </Card>
      </div>

      <aside className="space-y-4">
        {p.role === 'pro' ? (
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold">Résumé</h2>
            {p.resume ? (canSeeResume ? <div className="mt-3"><ResumeLink userId={p.id} file={p.resume} /></div> : <p className="mt-2 text-sm text-chefi-ink/70">Visible to restaurants.</p>)
              : <p className="mt-2 text-sm text-chefi-ink/70">{self ? <a href="#me" className="font-semibold text-chefi underline">Upload your résumé</a> : 'No résumé uploaded.'}</p>}
          </Card>
        ) : (
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold">Spatula Rating</h2>
            {p.rating ? <div className="mt-2"><MiniRating value={p.rating} /><p className="mt-2 text-xs text-chefi-ink/60">Sample rating.</p></div>
              : <p className="mt-2 text-sm text-chefi-ink/70">No ratings yet. Only verified hires who worked 15+ days can rate.</p>}
          </Card>
        )}
        {self && (
          <Card className="p-5">
            <h2 className="font-display text-lg font-bold">Your phone</h2>
            <p className="mt-2 text-sm text-chefi-ink/70">{p.phone ? <><b className="text-chefi-ink">{phoneLabel(p.phone)}</b><br />{p.role === 'pro' ? 'Shown to your connections and to restaurants you apply to.' : 'Shown on your page so cooks can call or text you.'}</> : <a href="#me" className="font-semibold text-chefi underline">Add your phone so people can call or text you</a>}</p>
          </Card>
        )}
        <BadgesCard u={p} />
      </aside>
    </div>
  )
}

/* ---------- Edit profile + résumé upload ---------- */

export function EditProfile() {
  const s = useStore()
  const u = me(s)!
  const [f, setF] = useState(() => ({ name: u.name, city: u.city, headline: u.headline, kind: u.kind, years: String(u.years), phone: u.phone, about: u.about }))
  const [skills, setSkills] = useState(u.skills)
  const [avail, setAvail] = useState<Contract[]>(u.availability)
  const [exp, setExp] = useState<Experience[]>(u.experience)
  const [certs, setCerts] = useState(u.certs.join('\n'))
  const [newExp, setNewExp] = useState({ role: '', place: '', years: '1' })
  const [msg, setMsg] = useState('')
  const [fileMsg, setFileMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const pro = u.role === 'pro'
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })
  const toggle = <T,>(arr: T[], x: T) => (arr.includes(x) ? arr.filter(y => y !== x) : [...arr, x])

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (f.name.trim().length < 2 || f.city.trim().length < 2) return setMsg('Name and city are required.')
    const phone = normalizePhone(f.phone)
    if (phone === null) return setMsg('That phone number looks incomplete. Example: 300 123 4567.')
    updateUser(u.id, {
      name: f.name.trim().slice(0, 80), city: f.city.trim().slice(0, 60), headline: f.headline.trim().slice(0, 60), kind: f.kind.trim().slice(0, 60),
      years: Math.max(0, Math.min(60, Number(f.years) || 0)), phone, about: f.about.trim().slice(0, 1500),
      skills, availability: avail, experience: exp, certs: certs.split('\n').map(c => c.trim()).filter(Boolean).slice(0, 10),
    })
    setMsg('Saved ✓')
    setTimeout(() => go(`p-${u.id}`), 500)
  }

  const [photoMsg, setPhotoMsg] = useState('')
  const uploadPhoto = async (file?: File) => {
    if (file) setPhotoMsg((await saveAvatar(u.id, file)) ?? 'Photo updated.')
  }

  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true)
    setFileMsg((await saveResume(u.id, file)) ?? 'Résumé uploaded ✓')
    setBusy(false)
  }

  const addExp = () => {
    if (!newExp.role.trim() || !newExp.place.trim()) return
    setExp([...exp, { role: newExp.role.trim().slice(0, 60), place: newExp.place.trim().slice(0, 60), years: Math.max(0, Math.min(60, Number(newExp.years) || 0)) }])
    setNewExp({ role: '', place: '', years: '1' })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Card className="flex flex-wrap items-center gap-5 p-6 sm:p-8">
        <Avatar u={u} size="h-20 w-20 text-2xl" round />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-bold">{pro ? 'Profile photo' : 'Logo or photo'}</h2>
          <p className="text-sm text-chefi-ink/65">A clear photo gets more replies. JPG, PNG or WebP, up to 5 MB.</p>
          {photoMsg && <p className="mt-1 text-sm font-semibold text-chefi" role="status">{photoMsg}</p>}
        </div>
        <label className={`${btn.base} ${btn.outline} h-11 cursor-pointer`}>
          <Icon name="image" className="h-5 w-5" /> Choose photo
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={e => void uploadPhoto(e.target.files?.[0])} />
        </label>
      </Card>
      {pro && (
        <Card className="p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold">Your résumé</h2>
          <p className="text-chefi-ink/70">Restaurants see it when you apply or when they find you in talent search.</p>
          <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void upload(e.dataTransfer.files[0]) }}
            className="mt-4 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-chefi/30 bg-chefi-wash p-8 text-center hover:border-chefi">
            <Icon name="upload" className="h-10 w-10 text-chefi" />
            <b className="text-chefi">{busy ? 'Uploading…' : 'Drop your résumé here or tap to choose'}</b>
            <span className="text-sm text-chefi-ink/60">PDF, Word or photo · up to {RESUME_MAX / 1024 / 1024} MB</span>
            <input type="file" className="sr-only" accept=".pdf,.doc,.docx,image/png,image/jpeg" onChange={e => void upload(e.target.files?.[0])} />
          </label>
          {fileMsg && <p className="mt-3 text-sm font-semibold text-chefi" role="status">{fileMsg}</p>}
          {u.resume && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <ResumeLink userId={u.id} file={u.resume} />
              <span className="text-sm text-chefi-ink/60">{Math.ceil(u.resume.size / 1024)} KB</span>
              <button onClick={() => { void removeResume(u.id); setFileMsg('Résumé removed.') }} className="text-sm font-semibold text-chefi-ink/70 underline">Remove</button>
            </div>
          )}
        </Card>
      )}

      <Card className="p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold">Edit {pro ? 'profile' : 'restaurant page'}</h1>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2" noValidate>
          <div><label htmlFor="e-name" className={label}>{pro ? 'Name' : 'Restaurant name'}</label><input id="e-name" className={input} value={f.name} onChange={set('name')} /></div>
          <div><label htmlFor="e-city" className={label}>City</label><input id="e-city" className={input} value={f.city} onChange={set('city')} /></div>
          {pro ? (
            <>
              <div><label htmlFor="e-head" className={label}>Your role</label><input id="e-head" className={input} value={f.headline} onChange={set('headline')} placeholder="Line cook, sous chef, waiter…" list="roles" />
                <datalist id="roles">{['Line cook', 'Sous chef', 'Chef de partie', 'Pastry chef', 'Kitchen assistant', 'Waiter', 'Barista', 'Bartender', 'Culinary student'].map(r => <option key={r} value={r} />)}</datalist></div>
              <div><label htmlFor="e-years" className={label}>Years in kitchens</label><input id="e-years" type="number" min={0} max={60} className={input} value={f.years} onChange={set('years')} /></div>
            </>
          ) : (
            <div><label htmlFor="e-kind" className={label}>Type of place</label><input id="e-kind" className={input} value={f.kind} onChange={set('kind')} placeholder="Restaurant, café, bakery, hotel…" /></div>
          )}
          <div><label htmlFor="e-phone" className={label}>Phone (calls, texts and WhatsApp)</label><input id="e-phone" className={input} type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} placeholder="300 123 4567" /><p className="mt-1 text-xs text-chefi-ink/60">{pro ? 'Only your connections and restaurants you apply to can see it.' : 'Shown on your page so cooks can reach you.'}</p></div>
          <div className="sm:col-span-2"><label htmlFor="e-about" className={label}>About</label>
            <textarea id="e-about" rows={4} className={`${input} h-auto py-3`} value={f.about} onChange={set('about')} placeholder={pro ? 'What you cook, how you work, what you want next.' : 'Your kitchen, your team, what makes it a good place to work.'} /></div>

          {pro && (
            <>
              <fieldset className="sm:col-span-2"><legend className={label}>Skills</legend>
                <div className="flex flex-wrap gap-2">{SKILLS.map(k => <button type="button" key={k} aria-pressed={skills.includes(k)} onClick={() => setSkills(toggle(skills, k))} className={chip(skills.includes(k))}>{k}</button>)}</div></fieldset>
              <fieldset className="sm:col-span-2"><legend className={label}>Open to</legend>
                <div className="flex flex-wrap gap-2">{CONTRACTS.map(c => <button type="button" key={c} aria-pressed={avail.includes(c)} onClick={() => setAvail(toggle(avail, c))} className={chip(avail.includes(c))}>{c}</button>)}</div></fieldset>
              <fieldset className="sm:col-span-2"><legend className={label}>Experience</legend>
                <ul className="space-y-2">
                  {exp.map((x, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 rounded-xl bg-chefi-wash px-4 py-2">
                      <span><b>{x.role}</b> · {x.place} · {x.years} yrs</span>
                      <button type="button" onClick={() => setExp(exp.filter((_, k) => k !== i))} className="text-sm font-semibold text-chefi-ink/70 underline">Remove</button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_90px_auto]">
                  <input aria-label="Role" className={input} placeholder="Role" value={newExp.role} onChange={e => setNewExp({ ...newExp, role: e.target.value })} />
                  <input aria-label="Place" className={input} placeholder="Restaurant" value={newExp.place} onChange={e => setNewExp({ ...newExp, place: e.target.value })} />
                  <input aria-label="Years" type="number" min={0} className={input} value={newExp.years} onChange={e => setNewExp({ ...newExp, years: e.target.value })} />
                  <button type="button" onClick={addExp} className={`${btn.base} ${btn.outline}`}>Add</button>
                </div>
              </fieldset>
              <div className="sm:col-span-2"><label htmlFor="e-certs" className={label}>Certifications (one per line)</label>
                <textarea id="e-certs" rows={2} className={`${input} h-auto py-3`} value={certs} onChange={e => setCerts(e.target.value)} placeholder="Food handling course" /></div>
            </>
          )}
          {msg && <p className="text-sm font-semibold text-chefi sm:col-span-2" role="status">{msg}</p>}
          <div className="flex gap-3 sm:col-span-2">
            <button className={`${btn.base} ${btn.primary}`}>Save profile</button>
            <a href={`#p-${u.id}`} className={`${btn.base} ${btn.outline}`}>View profile</a>
          </div>
        </form>
      </Card>
    </div>
  )
}

/* ---------- Network ---------- */

export function Network() {
  const s = useStore()
  const u = me(s)!
  const incoming = s.connections.filter(c => c.to === u.id && !c.accepted)
  const mine = s.connections.filter(c => c.accepted && (c.from === u.id || c.to === u.id)).map(c => userById(c.from === u.id ? c.to : c.from, s)).filter(Boolean) as User[]
  // sent-but-pending requests stay listed so the button can show Pending (tap again to withdraw)
  const suggestions = s.users.filter(x => { const c = x.id !== u.id && connectionBetween(s, u.id, x.id); return x.id !== u.id && (!c || (!c.accepted && c.from === u.id)) }).sort((a, b) => Number(a.city !== u.city) - Number(b.city !== u.city)).slice(0, 6)

  const person = (p: User, action: ReactNode) => (
    <li key={p.id} className="flex flex-wrap items-center justify-end gap-3 border-b border-chefi/10 py-3 last:border-0">
      <a href={`#p-${p.id}`}><Avatar u={p} /></a>
      <a href={`#p-${p.id}`} className="min-w-0 flex-1 basis-40 hover:underline"><b className="block truncate">{p.name}</b><span className="text-sm text-chefi-ink/60">{p.role === 'pro' ? p.headline : p.kind} · {p.city}</span></a>
      {action}
    </li>
  )

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
    <div className="space-y-4">
      {incoming.length > 0 && (
        <Card className="p-6">
          <h1 className="font-display text-xl font-bold">Invitations ({incoming.length})</h1>
          <ul className="mt-2">{incoming.map(c => { const p = userById(c.from, s); return p && person(p, (
            <span className="flex gap-2"><button onClick={() => removeConnection(c.id)} className={`${btn.base} ${btn.outline} h-10 px-4`}>Ignore</button><button onClick={() => acceptConnection(c.id)} className={`${btn.base} ${btn.primary} h-10 px-4`}>Accept</button></span>)) })}</ul>
        </Card>
      )}
      <Card className="p-6">
        <h2 className="font-display text-xl font-bold">People and kitchens you may know</h2>
        <ul className="mt-2">{suggestions.map(p => person(p, <ConnectButton other={p} />))}</ul>
        {!suggestions.length && <p className="mt-2 text-chefi-ink/60">You’re connected with everyone here.</p>}
      </Card>
      <Card className="p-6">
        <h2 className="font-display text-xl font-bold">Your connections ({mine.length})</h2>
        {mine.length ? <ul className="mt-2">{mine.map(p => person(p, <a href={`#chat-${p.id}`} className={`${btn.base} ${btn.primary} h-10 px-4`}>Message</a>))}</ul>
          : <p className="mt-2 text-chefi-ink/60">Connect with cooks and kitchens to grow your network.</p>}
      </Card>
    </div>
    <aside className="space-y-4"><ProfileMini u={u} /><BadgesCard u={u} /></aside>
    </div>
  )
}

/* ---------- Messages ---------- */

export function Messages({ other }: { other: string }) {
  const s = useStore()
  const u = me(s)!
  const list = threads(s.messages, u.id)
  const o = other ? userById(other, s) : undefined
  const convo = o ? s.messages.filter(m => (m.from === u.id && m.to === o.id) || (m.from === o.id && m.to === u.id)) : []
  const [text, setText] = useState('')
  const [meet, setMeet] = useState<{ open: boolean; day: string; hour: string; place: string; err: string }>({ open: false, day: '', hour: '', place: '', err: '' })
  const end = useRef<HTMLDivElement>(null)
  const quick = u.role === 'pro'
    ? ['Can I do a trial shift?', 'What’s the schedule?', 'Is there family meal?', 'Can I call you?']
    : ['Can you come for an interview?', 'When can you start?', 'Can we call you?', 'Send us your résumé, please']
  const suggestions = s.users.filter(x => x.id !== u.id && x.role !== u.role && !list.some(t => t.other === x.id)).sort((a, b) => Number(a.city !== u.city) - Number(b.city !== u.city)).slice(0, 4)

  useEffect(() => { if (o) markRead(u.id, o.id) }, [o, u.id, convo.length])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [convo.length, other])

  const submit = (e: FormEvent) => { e.preventDefault(); if (o) { send(u.id, o.id, text); setText('') } }
  const submitMeet = (e: FormEvent) => {
    e.preventDefault()
    if (!o) return
    const when = meet.day && meet.hour ? `${new Date(`${meet.day}T${meet.hour}`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${meet.hour}` : ''
    const problem = sendMeet(u.id, o.id, when, meet.place)
    setMeet(problem ? { ...meet, err: problem } : { open: false, day: '', hour: '', place: '', err: '' })
  }
  const suggest = (
    <ul className="mt-5 grid gap-3 xl:grid-cols-2">
      {suggestions.map(x => (
        <li key={x.id} className="rounded-2xl bg-white p-4 ring-1 ring-chefi/10">
          <a href={`#p-${x.id}`} className="flex items-center gap-3 hover:underline">
            <Avatar u={x} size="h-11 w-11 text-sm" />
            <span className="min-w-0"><b className="block truncate">{x.name}</b><span className="block truncate text-sm text-chefi-ink/60">{x.role === 'pro' ? x.headline : x.kind} · {x.city}</span></span>
          </a>
          <a href={`#chat-${x.id}`} className={`${btn.base} ${btn.primary} mt-3 h-10 w-full px-4`}><Icon name="chat" className="h-5 w-5" /> Message</a>
        </li>
      ))}
    </ul>
  )
  const bubble = (m: Message) => {
    const out = m.from === u.id
    if (!m.meet) return <span className="whitespace-pre-wrap">{m.text}</span>
    const answered = convo.some(x => x.at > m.at && x.from !== m.from && /^(✅|❌|Confirmed|Can’t make it)/.test(x.text))
    return (
      <span className="block min-w-56">
        <span className={`flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase ${out ? 'text-chefi-soft' : 'text-chefi'}`}><Icon name="calendar" className="h-4 w-4" /> Meet-up</span>
        <b className="mt-1 block text-lg">{m.meet.when}</b>
        <span className="flex items-center gap-1"><Icon name="pin" className="h-4 w-4 shrink-0" /> {m.meet.place}</span>
        {!out && !answered && (
          <span className="mt-3 flex gap-2">
            <button type="button" onClick={() => send(u.id, m.from, `Confirmed: ${m.meet!.when} at ${m.meet!.place}. See you there!`)} className="h-9 rounded-lg bg-chefi px-4 text-sm font-semibold text-white hover:bg-chefi-deep">Confirm</button>
            <button type="button" onClick={() => send(u.id, m.from, 'Can’t make it at that time. Can we pick another?')} className="h-9 rounded-lg px-3 text-sm font-semibold text-chefi ring-1 ring-chefi/25 hover:bg-chefi-wash">Can’t make it</button>
          </span>
        )}
      </span>
    )
  }

  return (
    <Card className="grid h-[calc(100svh-11rem)] min-h-[480px] overflow-hidden md:h-[calc(100svh-8rem)] md:grid-cols-[320px_minmax(0,1fr)]">
      <aside className={`border-r border-chefi/10 ${o ? 'hidden md:block' : ''} overflow-y-auto`}>
        <h1 className="border-b border-chefi/10 p-4 font-display text-xl font-bold">Messages</h1>
        {list.length ? list.map(t => {
          const p = userById(t.other, s)
          return p ? (
            <a key={t.other} href={`#chat-${p.id}`} className={`flex items-center gap-3 border-b border-chefi/10 p-4 hover:bg-chefi-wash ${t.other === other ? 'bg-chefi-wash' : ''}`}>
              <Avatar u={p} size="h-11 w-11 text-sm" />
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2"><b className="truncate">{p.name}</b><span className="shrink-0 text-xs text-chefi-ink/50">{ago(t.last.at)}</span></span>
                <span className={`block truncate text-sm ${t.unread ? 'font-bold text-chefi-ink' : 'text-chefi-ink/60'}`}>{t.last.from === u.id ? 'You: ' : ''}{t.last.text}</span>
              </span>
              {t.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-chefi px-1 text-xs font-bold text-white">{t.unread}</span>}
            </a>
          ) : null
        }) : <p className="p-6 text-chefi-ink/60">No conversations yet. Say hi to someone below, or message a {u.role === 'pro' ? 'restaurant from a job post' : 'professional from Find talent'}.</p>}
        {!o && <div className="p-4 md:hidden"><h2 className="font-display text-lg font-bold">Start a conversation</h2>{suggest}</div>}
      </aside>

      <section className={`flex min-h-0 flex-col ${o ? '' : 'hidden md:flex'}`}>
        {o ? (
          <>
            <header className="flex items-center gap-3 border-b border-chefi/10 p-4">
              <a href="#messages" className="md:hidden" aria-label="Back to conversations"><Icon name="back" /></a>
              <a href={`#p-${o.id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:underline">
                <Avatar u={o} size="h-10 w-10 text-sm" />
                <span className="min-w-0"><b className="block truncate">{o.name} {o.sample && <SampleTag />}</b><span className="text-sm text-chefi-ink/60">{o.role === 'pro' ? o.headline : o.kind}</span></span>
              </a>
            </header>
            <div className="border-b border-chefi/10 bg-white px-4 py-2"><Contact u={o} compact /></div>
            <div className="flex-1 space-y-2 overflow-y-auto bg-chefi-wash/50 p-4" aria-live="polite">
              {convo.length ? convo.map(m => (
                <div key={m.id} className={`flex ${m.from === u.id ? 'justify-end' : 'justify-start'}`}>
                  <p className={`max-w-[80%] rounded-2xl px-4 py-2 ${m.from === u.id ? 'rounded-br-md bg-chefi text-white' : 'rounded-bl-md bg-white ring-1 ring-chefi/10'}`}>
                    {bubble(m)}
                    <span className={`mt-0.5 block text-right text-[11px] ${m.from === u.id ? 'text-chefi-soft' : 'text-chefi-ink/50'}`}>{time(m.at)}</span>
                  </p>
                </div>
              )) : <p className="py-10 text-center text-chefi-ink/60">Say hello to {o.name}. Ask about the shift, the team or the kitchen.</p>}
              {o.sample && convo.length > 0 && <p className="pt-2 text-center text-xs text-chefi-ink/50">Sample account: switch to it from your profile menu to reply.</p>}
              <div ref={end} />
            </div>
            {meet.open && (
              <form onSubmit={submitMeet} className="grid gap-2 border-t border-chefi/10 bg-chefi-wash/60 p-3 sm:grid-cols-[1fr_1fr_1.4fr_auto]">
                <label><span className="sr-only">Day</span><input type="date" required className={input} value={meet.day} onChange={e => setMeet({ ...meet, day: e.target.value })} /></label>
                <label><span className="sr-only">Time</span><input type="time" required className={input} value={meet.hour} onChange={e => setMeet({ ...meet, hour: e.target.value })} /></label>
                <label><span className="sr-only">Place</span><input className={input} value={meet.place} maxLength={80} onChange={e => setMeet({ ...meet, place: e.target.value })} placeholder={`Place, e.g. ${u.role === 'restaurant' ? u.name : o.role === 'restaurant' ? o.name : 'the kitchen'}`} /></label>
                <button className={`${btn.base} ${btn.primary} h-12 px-5`}>Send invite</button>
                {meet.err && <p className="text-sm font-semibold text-red-700 sm:col-span-4" role="alert">{meet.err}</p>}
              </form>
            )}
            <div className="flex gap-2 overflow-x-auto border-t border-chefi/10 px-3 pt-3 [scrollbar-width:none]">
              <button type="button" onClick={() => setMeet({ ...meet, open: !meet.open, err: '' })} aria-expanded={meet.open}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-chefi px-3 text-sm font-semibold text-white hover:bg-chefi-deep active:scale-95"><Icon name="calendar" className="h-4 w-4" /> Plan a meet-up</button>
              {quick.map(q => <button key={q} type="button" onClick={() => setText(q)} className="h-9 shrink-0 rounded-lg bg-chefi-wash px-3 text-sm font-semibold text-chefi hover:bg-chefi-soft active:scale-95">{q}</button>)}
            </div>
            <form onSubmit={submit} className="flex gap-2 p-3">
              <label htmlFor="msg" className="sr-only">Message</label>
              <input id="msg" className={input} value={text} onChange={e => setText(e.target.value)} placeholder="Write a message…" autoComplete="off" maxLength={2000} />
              <button className={`${btn.base} ${btn.primary} px-4`} aria-label="Send"><Icon name="send" className="h-5 w-5" /></button>
            </form>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto bg-chefi-wash/40 p-6">
            <Icon name="chat" className="h-10 w-10 text-chefi" />
            <h2 className="mt-3 font-display text-2xl font-bold">{list.length ? 'Pick a conversation or start a new one' : 'Start your first conversation'}</h2>
            <p className="mt-1 text-chefi-ink/70">Message on Chefi, then call, text or plan a meet-up when you’re ready.</p>
            {suggest}
          </div>
        )}
      </section>
    </Card>
  )
}
