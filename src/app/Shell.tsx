import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Logo, Spatula, btn } from '../ui'
import { meta } from '../content'
import { threads, type Role } from './logic'
import { useStore, me, signUp, signIn, go, getSaveError, resetDemo } from './store'
import { Avatar, Card, Icon, SampleTag, input, label, chip, type IconName } from './kit'
import { ProHome, RestaurantHome, JobView, PostJob } from './Work'
import { FeedHome, Stories, PostCard } from './Feed'
import { ProfileView, EditProfile, Network, Messages } from './Social'

export function AppShell({ route }: { route: string }) {
  const s = useStore()
  const user = me(s)
  useEffect(() => { window.scrollTo(0, 0) }, [route]) // braces: scrollTo returns a Promise in newer browsers

  let page: ReactNode
  const [name, id = ''] = route.match(/^(p|job|chat)-(.+)$/)?.slice(1) ?? [route]
  if (name.startsWith('join')) page = <Join initial={name === 'join-restaurant' ? 'restaurant' : 'pro'} />
  else if (!user) page = <Welcome needLogin={name !== ''} />
  else if (name === '') page = <FeedHome />
  else if (name === 'jobs') page = user.role === 'pro' ? <ProHome /> : <RestaurantHome />
  else if (name === 'me') page = <EditProfile />
  else if (name === 'post') page = user.role === 'restaurant' ? <PostJob /> : <NotFound />
  else if (name === 'network') page = <Network />
  else if (name === 'messages' || name === 'chat') page = <Messages other={id} />
  else if (name === 'p') page = <ProfileView id={id} />
  else if (name === 'job') page = <JobView id={id} />
  else page = <NotFound />

  const unread = user ? threads(s.messages, user.id).reduce((n, t) => n + t.unread, 0) : 0
  const pending = user ? s.connections.filter(c => c.to === user.id && !c.accepted).length : 0
  const tabs: { href: string; icon: IconName; text: string; badge?: number; on: boolean; desktop?: boolean }[] = user ? [
    { href: '#', icon: 'home', text: 'Home', on: name === '' },
    { href: '#jobs', icon: 'jobs', text: user.role === 'pro' ? 'Jobs' : 'Hiring', on: name === 'jobs' || name === 'job' },
    { href: '#network', icon: 'people', text: 'Network', badge: pending, on: name === 'network' },
    ...(user.role === 'restaurant' ? [{ href: '#post', icon: 'plus' as const, text: 'Post job', on: name === 'post', desktop: true }] : []),
    { href: '#messages', icon: 'chat', text: 'Messages', badge: unread, on: name === 'messages' || name === 'chat' },
    { href: '#me', icon: 'user', text: 'Profile', on: name === 'me' || (name === 'p' && id === user.id) },
  ] : []

  return (
    <div className="min-h-screen bg-chefi-wash bg-[radial-gradient(60rem_30rem_at_0%_0%,#DCE1FF,transparent),radial-gradient(40rem_24rem_at_100%_100%,#FFF1CC,transparent)] bg-fixed pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-chefi/10 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-3 px-4">
          <Logo href="#" className="text-[26px] text-chefi" />
          <a href="#about" className="ml-2 hidden rounded-full px-3 py-2 text-sm font-semibold text-chefi-ink/70 hover:bg-chefi-wash hover:text-chefi lg:block">Get to know Chefi</a>
          <nav className="ml-auto hidden items-stretch md:flex" aria-label="App">
            {tabs.map(t => <Tab key={t.href} {...t} />)}
          </nav>
          {user ? <MeMenu /> : (
            <div className="ml-auto flex gap-2">
              <a href="#join-pro" className={`${btn.base} ${btn.outline} h-10 px-4`}>Join</a>
              <a href="#" className={`${btn.base} ${btn.primary} h-10 px-4`}>Sign in</a>
            </div>
          )}
        </div>
      </header>
      {getSaveError() && <p className="bg-gold px-4 py-2 text-center text-sm font-semibold text-chefi" role="alert">{getSaveError()}</p>}
      <main className="mx-auto max-w-[1180px] px-4 py-6">{page}</main>
      {user && (
        <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-chefi/10 bg-white/95 backdrop-blur-md md:hidden" aria-label="App">
          {tabs.filter(t => !t.desktop).map(t => <Tab key={t.href} {...t} />)}
        </nav>
      )}
    </div>
  )
}

function Tab({ href, icon, text, badge, on }: { href: string; icon: IconName; text: string; badge?: number; on: boolean }) {
  return (
    <a href={href} aria-current={on ? 'page' : undefined}
      className={`relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-3 text-xs font-semibold md:min-w-20 md:flex-none ${on ? 'text-chefi' : 'text-chefi-ink/55 hover:text-chefi'}`}>
      <Icon name={icon} />
      {text}
      {!!badge && <span className="absolute top-1.5 right-[calc(50%-20px)] grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-chefi">{badge}</span>}
      {on && <span className="absolute inset-x-2 bottom-0 hidden h-0.5 bg-chefi md:block" />}
    </a>
  )
}

function MeMenu() {
  const s = useStore()
  const user = me(s)!
  const others = s.users.filter(u => u.id !== user.id && (!u.sample || u.role === 'restaurant' || u.id === 's-andrea'))
  return (
    <details className="group relative ml-auto md:ml-2">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-1 hover:bg-chefi-wash" aria-label="Account menu">
        <Avatar u={user} size="h-10 w-10 text-sm" />
      </summary>
      <div onClick={e => { if ((e.target as Element).closest('a,button')) e.currentTarget.closest('details')?.removeAttribute('open') }} className="absolute right-0 mt-2 w-72 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-chefi/10">
        <a href={`#p-${user.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-chefi-wash">
          <Avatar u={user} size="h-11 w-11 text-sm" />
          <span className="min-w-0"><b className="block truncate">{user.name}</b><span className="text-sm text-chefi">View profile</span></span>
        </a>
        <a href="#me" className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-chefi-wash">Edit profile and résumé</a>
        <a href="#about" className="block rounded-xl px-3 py-2.5 font-semibold hover:bg-chefi-wash">Get to know Chefi</a>
        <p className="mt-2 border-t border-chefi/10 px-3 pt-3 pb-1 text-xs font-semibold text-chefi-ink/60">Switch account (this browser)</p>
        <div className="max-h-56 overflow-y-auto">
          {others.map(u => (
            <button key={u.id} onClick={() => { signIn(u.id); go('') }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-chefi-wash">
              <Avatar u={u} size="h-8 w-8 text-xs" /><span className="min-w-0 flex-1 truncate text-sm font-semibold">{u.name}</span>{u.sample && <SampleTag />}
            </button>
          ))}
        </div>
        <button onClick={() => { signIn(null); go('') }} className="mt-1 w-full rounded-xl px-3 py-2.5 text-left font-semibold text-chefi-ink/70 hover:bg-chefi-wash">Sign out</button>
      </div>
    </details>
  )
}

function Welcome({ needLogin }: { needLogin: boolean }) {
  const s = useStore()
  const mine = s.users.filter(u => !u.sample)
  const samples = s.users.filter(u => u.sample && (u.role === 'restaurant' || u.id === 's-andrea')).slice(0, 3)
  const [sure, setSure] = useState(false)
  const openJobs = s.jobs.filter(j => j.open).length
  const kitchens = new Set(s.jobs.filter(j => j.open).map(j => j.restaurantId)).size
  const pros = s.users.filter(u => u.role === 'pro').length
  const tour = (id: string) => { signIn(id); go(''); window.scrollTo(0, 0) }
  const tours = [
    { id: 's-andrea', emoji: '👩‍🍳', who: 'Be Andrea', role: 'Line cook in Cali', cta: 'Try as a cook', card: 'bg-gradient-to-br from-chefi via-chefi-mid to-[#7B61FF] text-white', sub: 'text-chefi-soft',
      points: [`Browse ${openJobs} jobs with the pay shown up front`, 'Fogón Central invited her to a trial shift: reply or plan a meet-up', 'Call, text or WhatsApp kitchens from their page', 'Post on the feed and level up from Commis to Head chef'] },
    { id: 's-fogon', emoji: '🍲', who: 'Be Fogón Central', role: 'Restaurant in Cali', cta: 'Try as a restaurant', card: 'bg-gradient-to-br from-[#FFC83D] via-[#FFB347] to-[#FF8A3D] text-chefi-ink', sub: 'text-chefi-ink/75',
      points: ['See who applied, with résumés and status', `Search ${pros} cooks, chefs, baristas and waiters by skill`, 'Call or text applicants who applied to you', 'Post a vacancy with a live preview'] },
  ]
  const latest = [...s.posts].sort((a, b) => b.at - a.at).slice(0, 3)
  return (
    <div className="space-y-12 py-4 lg:py-8">
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div>
        {needLogin && <p className="mb-4 rounded-xl bg-gold px-4 py-3 font-semibold text-chefi">Sign in or join to see that page.</p>}
        <h1 className="font-display text-[clamp(2.4rem,4vw+1rem,4rem)] leading-[1.03] font-extrabold tracking-[-0.035em] text-balance text-chefi-ink">
          Welcome to your <span className="bg-gradient-to-r from-chefi via-chefi-mid to-[#7B61FF] bg-clip-text text-transparent">kitchen community</span>. 🔥
        </h1>
        <p className="mt-4 max-w-xl text-lg text-chefi-ink/70">Find work with real salaries and schedules, or hire cooks, chefs and waiters who fit your kitchen.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#join-pro" className={`${btn.base} ${btn.primary} h-14 px-7 text-base`}>I’m looking for work</a>
          <a href="#join-restaurant" className={`${btn.base} ${btn.outline} h-14 px-7 text-base`}>I’m hiring</a>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm font-bold">
          <li className="rounded-full bg-white px-3 py-1.5 text-chefi shadow-sm ring-1 ring-chefi/10">💼 {openJobs} open jobs</li>
          <li className="rounded-full bg-white px-3 py-1.5 text-chefi shadow-sm ring-1 ring-chefi/10">🏪 {kitchens} kitchens hiring</li>
          <li className="rounded-full bg-gold px-3 py-1.5 text-chefi">💸 100% show the pay</li>
        </ul>
        <p className="mt-2 text-xs text-chefi-ink/50">Numbers from the sample data in this demo.</p>
        <a href="#about" className="mt-5 inline-flex items-center gap-2 font-semibold text-chefi hover:underline">
          <Spatula className="h-5 w-auto" /> New here? Get to know Chefi
        </a>
      </div>

      <Card className="p-6 sm:p-8">
        <h2 className="font-display text-2xl font-extrabold">Sign in</h2>
        {mine.length ? (
          <ul className="mt-4 space-y-2">
            {mine.map(u => (
              <li key={u.id}>
                <button onClick={() => signIn(u.id)} className="flex w-full items-center gap-3 rounded-xl p-3 text-left ring-1 ring-chefi/10 hover:bg-chefi-wash">
                  <Avatar u={u} size="h-11 w-11 text-sm" />
                  <span className="min-w-0"><b className="block truncate">{u.name}</b><span className="text-sm text-chefi-ink/60">{u.role === 'pro' ? u.headline || 'Professional' : u.kind || 'Restaurant'} · {u.city}</span></span>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-chefi-ink/70">No accounts on this browser yet. Join above, it takes a minute.</p>}
        <p className="mt-6 text-sm font-semibold text-chefi-ink/70">Or explore with a sample account</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {samples.map(u => <button key={u.id} onClick={() => signIn(u.id)} className={chip(false)}>{u.name}</button>)}
        </div>
        <p className="mt-6 border-t border-chefi/10 pt-4 text-xs text-chefi-ink/60">
          Prototype: accounts, messages and résumés are saved only in this browser.{' '}
          <button className="underline" onClick={() => { if (sure) { resetDemo(); setSure(false) } else setSure(true) }}>{sure ? 'Tap again to erase everything' : 'Reset demo data'}</button>
        </p>
      </Card>
    </div>

    <section aria-labelledby="tour-h">
      <h2 id="tour-h" className="font-display text-3xl font-extrabold tracking-tight">Take Chefi for a spin 🚀</h2>
      <p className="mt-1 text-chefi-ink/70">Jump into a sample account and see both sides in ten seconds.</p>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {tours.map(t => (
          <div key={t.id} className={`relative overflow-hidden rounded-3xl p-6 shadow-xl sm:p-8 ${t.card}`}>
            <span className="pointer-events-none absolute -top-4 -right-2 text-[7rem] opacity-20 select-none" aria-hidden="true">{t.emoji}</span>
            <p className="text-4xl" aria-hidden="true">{t.emoji}</p>
            <h3 className="mt-2 font-display text-2xl font-extrabold">{t.who}</h3>
            <p className={`font-semibold ${t.sub}`}>{t.role} · Sample account</p>
            <ul className="mt-4 space-y-2">
              {t.points.map(x => <li key={x} className="flex gap-2"><span aria-hidden="true">✓</span><span>{x}</span></li>)}
            </ul>
            <button onClick={() => tour(t.id)} className={`${btn.base} mt-6 bg-white text-chefi shadow-lg hover:bg-chefi-ink hover:text-white`}>{t.cta} →</button>
          </div>
        ))}
      </div>
    </section>

    <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]" aria-labelledby="cooking-h">
      <div className="min-w-0 space-y-4">
        <h2 id="cooking-h" className="font-display text-3xl font-extrabold tracking-tight">What’s cooking on Chefi 🍳</h2>
        <Stories viewer={null} />
        {latest.map(p => <PostCard key={p.id} p={p} />)}
        <a href="#join-pro" className={`${btn.base} ${btn.primary}`}>Join to post and react</a>
      </div>
      <aside className="space-y-4 lg:pt-14">
        {[
          { t: 'For chefs and cooks', e: '👨‍🍳', items: ['Real pay, hours and duties on every job', 'Apply in one tap with your profile and résumé', 'Spatula Ratings from people who worked there', 'Free, always'] },
          { t: 'For restaurants', e: '🏪', items: ['Applicants with résumés, skills and experience', 'Call, text or meet candidates fast', 'Track every applicant from Sent to Hired', '30-day free trial'] },
          { t: 'Talk for real', e: '📞', items: ['Call, text or WhatsApp from a profile', 'Plan a meet-up with a day, time and place', 'Phone numbers stay private until you connect or apply'] },
        ].map(b => (
          <Card key={b.t} className="p-5">
            <h3 className="font-display text-lg font-extrabold"><span aria-hidden="true">{b.e}</span> {b.t}</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-chefi-ink/80">{b.items.map(x => <li key={x} className="flex gap-2"><span className="text-chefi" aria-hidden="true">✓</span>{x}</li>)}</ul>
          </Card>
        ))}
      </aside>
    </section>
    </div>
  )
}

function Join({ initial }: { initial: Role }) {
  const [role, setRole] = useState<Role>(initial)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => setRole(initial), [initial])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2 || city.trim().length < 2) return setErr('Please add a name and a city.')
    signUp(role, name.slice(0, 80), city.slice(0, 60))
    go('me')
  }
  return (
    <div className="mx-auto grid max-w-5xl items-start gap-5 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <Card className="p-6 sm:p-8">
        <p className="text-sm font-semibold text-chefi">{meta.tagline}</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Join Chefi</h1>
        <div role="radiogroup" aria-label="I am" className="mt-6 grid grid-cols-2 gap-2">
          {(['pro', 'restaurant'] as const).map(r => (
            <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => setRole(r)}
              className={`rounded-2xl p-4 text-left ring-2 transition-colors ${role === r ? 'bg-chefi text-white ring-chefi' : 'bg-white ring-chefi/15 hover:bg-chefi-wash'}`}>
              <b className="block">{r === 'pro' ? 'I’m looking for work' : 'I’m hiring'}</b>
              <span className={`text-sm ${role === r ? 'text-chefi-soft' : 'text-chefi-ink/60'}`}>{r === 'pro' ? 'Free, always' : '30-day free trial'}</span>
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="j-name" className={label}>{role === 'pro' ? 'Your name' : 'Restaurant name'}</label>
            <input id="j-name" className={input} value={name} onChange={e => setName(e.target.value)} autoComplete={role === 'pro' ? 'name' : 'organization'} required />
          </div>
          <div>
            <label htmlFor="j-city" className={label}>City</label>
            <input id="j-city" className={input} value={city} onChange={e => setCity(e.target.value)} placeholder="Cali, Bogotá, Medellín…" autoComplete="address-level2" required />
          </div>
          {err && <p className="text-sm font-semibold text-red-700" role="alert">{err}</p>}
          <button className={`${btn.base} ${btn.primary} w-full`}>Create my {role === 'pro' ? 'profile' : 'restaurant page'}</button>
        </form>
        <p className="mt-4 text-center text-sm text-chefi-ink/60">Already have an account? <a href="#" className="font-semibold text-chefi underline">Sign in</a></p>
      </Card>
      <div className={`rounded-3xl p-6 shadow-xl sm:p-8 ${role === 'pro' ? 'bg-gradient-to-br from-chefi via-chefi-mid to-[#7B61FF] text-white' : 'bg-gradient-to-br from-[#FFC83D] via-[#FFB347] to-[#FF8A3D] text-chefi-ink'}`}>
        <p className="text-5xl" aria-hidden="true">{role === 'pro' ? '👨‍🍳' : '🏪'}</p>
        <h2 className="mt-3 font-display text-2xl font-extrabold">{role === 'pro' ? 'What you get' : 'What your kitchen gets'}</h2>
        <ul className="mt-4 space-y-3">
          {(role === 'pro'
            ? ['💸 Jobs that show the real pay and hours', '⚡ Apply in one tap with your résumé', '📞 Call, text or meet kitchens directly', '🏆 Badges and levels as you grow', '🔥 A feed to share dishes, tips and wins']
            : ['📋 Applicants with résumés and skills', '🔎 Search cooks by skill, city and availability', '📞 Call or text applicants right away', '📅 Plan interviews and trial shifts in the chat', '⭐ Earn a Spatula Rating from your crew']
          ).map(x => <li key={x} className="text-lg font-semibold">{x}</li>)}
        </ul>
        <p className={`mt-6 text-sm ${role === 'pro' ? 'text-chefi-soft' : 'text-chefi-ink/70'}`}>{role === 'pro' ? 'Free, always.' : '30-day free trial, then flat monthly pricing.'}</p>
      </div>
    </div>
  )
}

export function NotFound() {
  return (
    <Card className="mx-auto max-w-md p-8 text-center">
      <Spatula className="mx-auto h-16 w-auto text-chefi" />
      <h1 className="mt-4 font-display text-2xl font-extrabold">86’d. That page isn’t here.</h1>
      <a href="#" className={`${btn.base} ${btn.primary} mt-6`}>Back to home</a>
    </Card>
  )
}
