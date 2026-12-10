import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { hero, nav, meta } from '../content'
import { Logo, Spatula, btn, confettiFrom, Tilt } from '../ui'

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-chefi/10 bg-white/90 backdrop-blur-md">
      <nav className="wrap flex h-[68px] items-center gap-4 px-[max(5vw,16px)] xl:px-0" aria-label="Main">
        <Logo className="text-[26px] text-chefi" />
        <a href="#" className="hidden rounded-full bg-chefi-wash px-3 py-1.5 text-sm font-bold text-chefi hover:bg-chefi-soft sm:block">Open the app</a>
        <ul className="ml-6 hidden items-center gap-6 text-[15px] font-medium lg:flex">
          {nav.links.map(l => (
            <li key={l.href}><a className="rounded text-chefi-ink/75 transition-colors hover:text-chefi" href={l.href}>{l.label}</a></li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-2">
          <a href="#join-restaurant" onClick={confettiFrom} className={`${btn.base} ${btn.primary} h-10 px-4 sm:h-11 sm:px-5`}>
            <span className="sm:hidden">{nav.hireShort}</span><span className="hidden sm:inline">{nav.hire}</span>
          </a>
          <a href="#join-pro" onClick={confettiFrom} className={`${btn.base} ${btn.outline} h-10 px-4 sm:h-11 sm:px-5`}>
            <span className="sm:hidden">{nav.workShort}</span><span className="hidden sm:inline">{nav.work}</span>
          </a>
        </div>
      </nav>
    </header>
  )
}

export function MiniRating({ value, light = false }: { value: number; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${value} out of 5 spatulas`}>
      {[1, 2, 3, 4, 5].map(i => (
        <Spatula key={i} className={`h-3.5 w-auto ${i <= Math.round(value) ? 'text-gold' : light ? 'text-white/25' : 'text-chefi/20'}`}
          stroke={i <= Math.round(value) ? '#0C198D' : undefined} />
      ))}
      <b className={`ml-1 text-xs ${light ? 'text-white' : 'text-chefi-ink'}`}>{value}</b>
    </span>
  )
}

export function Phone({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="relative mx-auto w-[280px] sm:w-[300px]" role="img" aria-label={label}>
      <div className="rounded-[44px] bg-chefi-deep p-2.5 shadow-[0_30px_60px_-20px_rgba(7,13,77,.6)] ring-1 ring-white/20">
        <div className="relative h-[560px] overflow-hidden rounded-[36px] bg-chefi-wash sm:h-[600px]">
          <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-chefi-ink">
            <span>9:41</span>
            <span className="h-5 w-20 rounded-full bg-chefi-deep" />
            <span className="flex gap-1"><i className="h-2.5 w-3 rounded-sm bg-chefi-ink" /><i className="h-2.5 w-5 rounded-sm border border-chefi-ink" /></span>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

export function JobCard({ j, applied = false }: { j: typeof hero.feed[number]; applied?: boolean }) {
  return (
    <article className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-chefi/10">
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-chefi font-display text-sm font-extrabold text-white">{j.initials}</span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-bold text-chefi-ink">{j.role}</p>
          <p className="truncate text-[11px] text-chefi-ink/60">{j.place}</p>
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-semibold">
        <span className="rounded-full bg-chefi px-2 py-0.5 text-white">{j.pay}</span>
        <span className="rounded-full bg-chefi-wash px-2 py-0.5 text-chefi">{j.schedule}</span>
        <span className="rounded-full bg-chefi-wash px-2 py-0.5 text-chefi">{j.contract}</span>
      </div>
      <div className="mt-2.5 flex items-center justify-between">
        <MiniRating value={j.rating} />
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${applied ? 'bg-chefi-wash text-chefi' : 'bg-chefi text-white'}`}>
          {applied ? 'Applied ✓' : 'Apply in 1 tap'}
        </span>
      </div>
    </article>
  )
}

function FeedScreen() {
  return (
    <div className="px-3.5">
      <div className="flex items-center justify-between py-2">
        <span className="inline-flex items-end font-display text-lg font-extrabold tracking-[-0.04em] text-chefi">CHEF<Spatula className="ml-0.5 -mb-0.5 h-6 w-auto" /></span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-chefi text-[11px] font-bold text-white">You</span>
      </div>
      <div className="rounded-xl bg-white px-3 py-2 text-[12px] text-chefi-ink/50 ring-1 ring-chefi/10">Search line cook, Cali…</div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {hero.filters.map((f, i) => (
          <span key={f} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${i === 1 ? 'bg-chefi text-white' : 'bg-white text-chefi ring-1 ring-chefi/15'}`}>{f}</span>
        ))}
      </div>
      <p className="mt-3 mb-2 text-[11px] font-semibold text-chefi-ink/60">Jobs that match you</p>
      <div className="space-y-2.5">
        {hero.feed.map((j, i) => <JobCard key={j.role} j={j} applied={i === 1} />)}
      </div>
      <div className="mt-2.5 rounded-2xl bg-chefi p-3.5 text-white">
        <p className="text-[12px] font-bold">Transparency Standard</p>
        <p className="mt-0.5 text-[11px] text-chefi-soft">Every post shows pay, hours and role.</p>
      </div>
    </div>
  )
}

export function Hero() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const y1 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -60])
  const y2 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -110])
  const y3 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -30])
  const chip = 'rounded-2xl bg-white px-4 py-3 text-sm font-bold text-chefi-ink shadow-[0_18px_40px_-16px_rgba(7,13,77,.55)]'

  return (
    <section id="top" className="relative overflow-hidden bg-chefi text-white">
      {/* Big spatula flips in once on load, like a pancake. */}
      <motion.div className="pointer-events-none absolute -right-16 -bottom-24 text-white/[0.06] sm:right-[2%]"
        initial={reduce ? false : { rotate: -200, y: -260, opacity: 0 }} animate={{ rotate: -18, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 60, damping: 11, delay: 0.15 }} aria-hidden="true">
        <Spatula className="h-[620px] w-auto sm:h-[760px]" />
      </motion.div>

      <div className="band wrap relative grid items-center gap-12 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <motion.p initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-chefi-soft">
            <Spatula className="h-4 w-auto text-gold" /> {meta.tagline} · {meta.spanishLine}
          </motion.p>
          <motion.h1 initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }}
            className="font-display text-[clamp(2.6rem,5vw+1rem,4.75rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">
            {hero.title}
          </motion.h1>
          <motion.p initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-chefi-soft sm:text-xl">
            {hero.sub}
          </motion.p>
          <motion.div initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}
            className="mt-9 flex flex-wrap gap-3">
            <a href="#join-restaurant" onClick={confettiFrom} className={`${btn.base} ${btn.light} h-14 px-7 text-base`}>{nav.hire}</a>
            <a href="#join-pro" onClick={confettiFrom} className={`${btn.base} ${btn.ghost} h-14 px-7 text-base`}>{nav.work}</a>
          </motion.div>
        </div>

        <div className="relative py-6">
          <Tilt><Phone label="Chefi app prototype showing a job feed with salaries, schedules and spatula ratings"><FeedScreen /></Phone></Tilt>
          <motion.div style={{ y: y1 }} className="absolute top-10 -left-2 hidden sm:block lg:-left-10"><div className={`${chip} floaty`}>{hero.floating[0]}</div></motion.div>
          <motion.div style={{ y: y2 }} className="absolute top-[42%] -right-1 hidden sm:block lg:-right-6">
            <div className={`${chip} floaty-2 flex items-center gap-2`}><Spatula className="h-5 w-auto text-gold" stroke="#0C198D" />{hero.floating[1]}</div>
          </motion.div>
          <motion.div style={{ y: y3 }} className="absolute bottom-16 left-0 hidden sm:block lg:-left-4"><div className={`${chip.replace("bg-white", "bg-gold")} floaty-3`}>{hero.floating[2]} ✓</div></motion.div>
          <p className="mt-5 text-center text-xs font-medium text-chefi-soft">{hero.previewNote}</p>
        </div>
      </div>
    </section>
  )
}
