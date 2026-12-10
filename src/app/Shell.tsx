import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Logo, Spatula, btn } from '../ui'
import { meta } from '../content'
import { threads, type Role } from './logic'
import { useStore, me, signUp, signIn, go, getSaveError, resetDemo } from './store'
import { Avatar, Card, Icon, SampleTag, input, label, chip, type IconName } from './kit'
import { ProHome, RestaurantHome, JobView, PostJob } from './Work'
import { ProfileView, EditProfile, Network, Messages } from './Social'

export function AppShell({ route }: { route: string }) {
  const s = useStore()
  const user = me(s)
  useEffect(() => { window.scrollTo(0, 0) }, [route]) // braces: scrollTo returns a Promise in newer browsers

  let page: ReactNode
  const [name, id = ''] = route.match(/^(p|job|chat)-(.+)$/)?.slice(1) ?? [route]
  if (name.startsWith('join')) page = <Join initial={name === 'join-restaurant' ? 'restaurant' : 'pro'} />
  else if (!user) page = <Welcome needLogin={name !== ''} />
  else if (name === '') page = user.role === 'pro' ? <ProHome /> : <RestaurantHome />
  else if (name === 'me') page = <EditProfile />
  else if (name === 'post') page = user.role === 'restaurant' ? <PostJob /> : <NotFound />
  else if (name === 'network') page = <Network />
  else if (name === 'messages' || name === 'chat') page = <Messages other={id} />
  else if (name === 'p') page = <ProfileView id={id} />
  else if (name === 'job') page = <JobView id={id} />
  else page = <NotFound />

  const unread = user ? threads(s.messages, user.id).reduce((n, t) => n + t.unread, 0) : 0
  const pending = user ? s.connections.filter(c => c.to === user.id && !c.accepted).length : 0
  const tabs: { href: string; icon: IconName; text: string; badge?: number; on: boolean }[] = user ? [
    { href: '#', icon: 'home', text: 'Home', on: name === '' || name === 'job' },
    { href: '#network', icon: 'people', text: 'Network', badge: pending, on: name === 'network' },
    ...(user.role === 'restaurant' ? [{ href: '#post', icon: 'plus' as const, text: 'Post job', on: name === 'post' }] : []),
    { href: '#messages', icon: 'chat', text: 'Messages', badge: unread, on: name === 'messages' || name === 'chat' },
    { href: '#me', icon: 'user', text: 'Profile', on: name === 'me' || (name === 'p' && id === user.id) },
  ] : []

  return (
    <div className="min-h-screen bg-chefi-wash pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b border-chefi/10 bg-white">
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
        <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-chefi/10 bg-white md:hidden" aria-label="App">
          {tabs.map(t => <Tab key={t.href} {...t} />)}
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
  return (
    <div className="grid items-center gap-10 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:py-14">
      <div>
        {needLogin && <p className="mb-4 rounded-xl bg-gold px-4 py-3 font-semibold text-chefi">Sign in or join to see that page.</p>}
        <h1 className="font-display text-[clamp(2.4rem,4vw+1rem,4rem)] leading-[1.03] font-extrabold tracking-[-0.035em] text-balance text-chefi-ink">
          Welcome to your kitchen community.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-chefi-ink/70">Find work with real salaries and schedules, or hire cooks, chefs and waiters who fit your kitchen.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#join-pro" className={`${btn.base} ${btn.primary} h-14 px-7 text-base`}>I’m looking for work</a>
          <a href="#join-restaurant" className={`${btn.base} ${btn.outline} h-14 px-7 text-base`}>I’m hiring</a>
        </div>
        <a href="#about" className="mt-6 inline-flex items-center gap-2 font-semibold text-chefi hover:underline">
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
    <div className="mx-auto max-w-lg py-6">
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
