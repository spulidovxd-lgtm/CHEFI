import { useRef, useState, type KeyboardEvent } from 'react'
import {
  AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useVelocity,
} from 'framer-motion'
import { problem, twoSides, rating, transparency, talent, hero } from '../content'
import { CountUp, Reveal, SectionHead, Spatula, Tilt, fireConfetti } from '../ui'
import { JobCard, MiniRating, Phone } from './Hero'

/* ---------- Problem: the turnover cycle spins faster while you scroll ---------- */

function TurnoverCycle() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const vel = useVelocity(scrollY)
  const angle = useMotionValue(0)
  useAnimationFrame((_, dt) => {
    if (reduce) return
    const speed = 30 + Math.min(Math.abs(vel.get()) * 0.35, 520) // degrees per second
    angle.set((angle.get() + (speed * dt) / 1000) % 360)
  })
  const nodes = [
    { label: problem.beats[0].title, pos: 'left-1/2 top-0 -translate-x-1/2' },
    { label: problem.beats[1].title, pos: 'right-0 bottom-[14%]' },
    { label: problem.beats[2].title, pos: 'left-0 bottom-[14%]' },
  ]
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]" role="img"
      aria-label="Turnover cycle: scramble, rushed hire, they leave, and repeat">
      <svg viewBox="0 0 100 100" className="absolute inset-[10%] h-[80%] w-[80%]">
        <circle cx="50" cy="50" r="48" fill="none" stroke="#0C198D" strokeOpacity=".18" strokeWidth="1.2" strokeDasharray="3 3" />
      </svg>
      <motion.div className="absolute inset-[10%]" style={{ rotate: angle }}>
        <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rotate-90 text-gold drop-shadow-md">
          <Spatula className="h-16 w-auto" stroke="#0C198D" />
        </span>
      </motion.div>
      {nodes.map(n => (
        <span key={n.label} className={`absolute ${n.pos} rounded-full bg-chefi px-4 py-2 text-sm font-bold text-white shadow-lg`}>{n.label}</span>
      ))}
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-display text-4xl font-extrabold tracking-tight text-chefi">Repeat.</p>
          <p className="mt-1 text-sm text-chefi-ink/60">Scroll faster, it spins faster.</p>
        </div>
      </div>
    </div>
  )
}

export function Problem() {
  return (
    <section id="problem" className="band bg-white">
      <div className="wrap">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <SectionHead title={problem.title} sub={problem.sub} />
            <ol className="mt-8 space-y-3">
              {problem.beats.map((b, i) => (
                <Reveal key={b.title} delay={i * 0.1}>
                  <li className="flex gap-4 rounded-2xl bg-chefi-wash p-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-chefi font-bold text-white">{i + 1}</span>
                    <div><p className="font-bold text-chefi-ink">{b.title}</p><p className="text-chefi-ink/70">{b.text}</p></div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
          <Reveal><TurnoverCycle /></Reveal>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {problem.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <Tilt className="h-full rounded-3xl bg-chefi p-6 text-white">
                <p className="font-display text-[clamp(2.4rem,3vw+1rem,3.25rem)] leading-none font-extrabold tracking-tight">
                  <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </p>
                <p className="mt-3 leading-snug text-chefi-soft">{s.label}</p>
                <p className="mt-4 text-xs text-white/60">{s.source}</p>
              </Tilt>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm text-chefi-ink/60">{problem.context}</p>
      </div>
    </section>
  )
}

/* ---------- Two sides: one switch flips the whole section ---------- */

function RestaurantScreen() {
  const field = (k: string, v: string) => (
    <div className="rounded-xl bg-white px-3 py-2 ring-1 ring-chefi/10"><p className="text-[10px] font-semibold text-chefi-ink/50">{k}</p><p className="text-[12px] font-bold text-chefi-ink">{v}</p></div>
  )
  const cands = [
    { i: 'AM', role: 'Line cook · 4 yrs', skills: ['Grill', 'Food safety'] },
    { i: 'JR', role: 'Line cook · 2 yrs', skills: ['Knife skills', 'Sauces'] },
    { i: 'LS', role: 'Culinary student', skills: ['Bakery', 'Food safety'] },
  ]
  return (
    <div className="space-y-2 px-3.5 pt-2">
      <p className="font-display text-base font-extrabold text-chefi">New vacancy</p>
      <div className="grid grid-cols-2 gap-2">
        {field('Role', 'Line cook')}{field('Contract', 'Full-time')}
        {field('Salary', 'COP 1,800,000/mo')}{field('Schedule', 'Mon–Fri 7–3')}
      </div>
      <div className="rounded-full bg-chefi py-2 text-center text-[12px] font-bold text-white">Publish vacancy</div>
      <p className="pt-2 text-[11px] font-semibold text-chefi-ink/60">Candidates who match</p>
      {cands.map(c => (
        <div key={c.i} className="flex items-center gap-2.5 rounded-2xl bg-white p-3 ring-1 ring-chefi/10">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-chefi-wash text-[12px] font-bold text-chefi">{c.i}</span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold text-chefi-ink">{c.role}</p>
            <p className="mt-0.5 flex flex-wrap gap-1">{c.skills.map(s => <span key={s} className="rounded-full bg-chefi-wash px-1.5 text-[10px] font-semibold text-chefi">{s}</span>)}</p>
          </div>
          <span className="rounded-full bg-chefi px-2.5 py-1 text-[10px] font-bold text-white">WhatsApp</span>
        </div>
      ))}
    </div>
  )
}

function WorkerScreen() {
  return (
    <div className="space-y-2.5 px-3.5 pt-2">
      <p className="font-display text-base font-extrabold text-chefi">Find your kitchen</p>
      <div className="flex flex-wrap gap-1.5">
        {['COP 1.5M+', 'Near me', 'Full-time', '4+ spatulas', 'Weekend shifts'].map((f, i) => (
          <span key={f} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${i % 2 ? 'bg-white text-chefi ring-1 ring-chefi/15' : 'bg-chefi text-white'}`}>{f}</span>
        ))}
      </div>
      {hero.feed.map((j, i) => <JobCard key={j.role} j={j} applied={i === 0} />)}
    </div>
  )
}

export function TwoSides() {
  const [side, setSide] = useState<'restaurant' | 'worker'>('restaurant')
  const isR = side === 'restaurant'
  const data = isR ? twoSides.restaurant : twoSides.worker
  const onKey = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    setSide(isR ? 'worker' : 'restaurant')
    e.currentTarget.querySelectorAll<HTMLElement>('[role=radio]')[isR ? 1 : 0]?.focus()
  }
  return (
    <section id="how" className={`band transition-colors duration-500 ${isR ? 'bg-chefi text-white' : 'bg-chefi-wash text-chefi-ink'}`}>
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <SectionHead title={twoSides.title} sub={twoSides.sub} light={isR} />
          <div role="radiogroup" aria-label="Choose your side" onKeyDown={onKey}
            className={`mt-8 inline-flex rounded-full p-1.5 ${isR ? 'bg-white/10' : 'bg-white ring-1 ring-chefi/15'}`}>
            {(['restaurant', 'worker'] as const).map(s => {
              const on = side === s
              return (
                <button key={s} role="radio" aria-checked={on} tabIndex={on ? 0 : -1} onClick={() => setSide(s)}
                  className={`relative h-12 rounded-full px-5 text-[15px] font-bold transition-colors ${on ? (isR ? 'text-chefi' : 'text-white') : isR ? 'text-white/80' : 'text-chefi/70'}`}>
                  {on && <motion.span layoutId="side-pill" className={`absolute inset-0 rounded-full ${isR ? 'bg-white' : 'bg-chefi'}`} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className="relative">{s === 'restaurant' ? twoSides.restaurantLabel : twoSides.workerLabel}</span>
                </button>
              )
            })}
          </div>
          <AnimatePresence mode="wait">
            <motion.ol key={side} className="mt-8 space-y-4" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
              {data.steps.map((st, i) => (
                <li key={st.title} className="flex gap-4">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-bold ${isR ? 'bg-gold text-chefi' : 'bg-chefi text-white'}`}>{i + 1}</span>
                  <div>
                    <p className="text-lg font-bold">{st.title}</p>
                    <p className={isR ? 'text-chefi-soft' : 'text-chefi-ink/70'}>{st.text}</p>
                  </div>
                </li>
              ))}
            </motion.ol>
          </AnimatePresence>
        </div>
        <div>
          <Tilt>
            <Phone label={isR ? 'Prototype: a restaurant publishing a vacancy and seeing matching candidates' : 'Prototype: a cook filtering jobs by salary, rating and shifts'}>
              <AnimatePresence mode="wait">
                <motion.div key={side} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.3 }}>
                  {isR ? <RestaurantScreen /> : <WorkerScreen />}
                </motion.div>
              </AnimatePresence>
            </Phone>
          </Tilt>
          <p className={`mt-4 text-center text-xs ${isR ? 'text-chefi-soft' : 'text-chefi-ink/60'}`}>{hero.previewNote}</p>
        </div>
      </div>
    </section>
  )
}

/* ---------- Spatula Rating demo ---------- */

export function SpatulaRating() {
  const [value, setValue] = useState(0)
  const [hover, setHover] = useState(0)
  const btns = useRef<(HTMLButtonElement | null)[]>([])
  const shown = hover || value
  const pick = (n: number) => {
    setValue(n)
    if (n === 5) {
      const r = btns.current[4]?.getBoundingClientRect()
      fireConfetti(r ? r.left + r.width / 2 : undefined, r ? r.top : undefined)
    }
  }
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = Math.min(5, Math.max(1, (value || 0) + d))
    pick(n); btns.current[n - 1]?.focus()
  }
  const listRef = useRef(null)
  const checksIn = useInView(listRef, { once: true, amount: 0.6 })

  return (
    <section id="rating" className="band bg-chefi-wash">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <SectionHead title={rating.title} sub={rating.sub} />
          <Reveal className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-chefi/10">
            <p className="font-display text-xl font-extrabold text-chefi-ink">{rating.verifiedTitle}</p>
            <p className="mt-2 text-chefi-ink/70">{rating.verifiedText}</p>
            <ul ref={listRef} className="mt-5 space-y-3">
              {rating.checks.map((c, i) => (
                <motion.li key={c} className="flex items-center gap-3 font-semibold"
                  initial={{ opacity: 0.35 }} animate={checksIn ? { opacity: 1 } : {}} transition={{ delay: 0.3 + i * 0.45 }}>
                  <motion.span className="grid h-8 w-8 place-items-center rounded-full bg-chefi text-white"
                    initial={{ scale: 0.6 }} animate={checksIn ? { scale: [0.6, 1.25, 1] } : {}} transition={{ delay: 0.3 + i * 0.45 }}>✓</motion.span>
                  {c}
                </motion.li>
              ))}
            </ul>
            <motion.p initial={{ opacity: 0 }} animate={checksIn ? { opacity: 1 } : {}} transition={{ delay: 1.8 }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-chefi px-4 py-2 text-sm font-bold text-white">
              <Spatula className="h-4 w-auto text-gold" /> Rating unlocked
            </motion.p>
          </Reveal>
        </div>

        <Reveal>
          <Tilt className="rounded-[32px] bg-chefi p-7 text-white shadow-[0_30px_60px_-24px_rgba(7,13,77,.7)] sm:p-10">
            <div className="flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white font-display text-lg font-extrabold text-chefi">FC</span>
              <div>
                <p className="font-display text-2xl font-extrabold">{rating.demoPlace}</p>
                <p className="text-sm text-chefi-soft">{rating.demoNote}</p>
              </div>
            </div>
            <p id="rate-label" className="mt-8 font-semibold">How was the kitchen to work in?</p>
            <div className="relative mt-4">
              <AnimatePresence>
                {shown > 0 && (
                  <motion.p key={shown} initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                    className="absolute -top-2 right-0 -translate-y-full rounded-2xl bg-gold px-4 py-2 font-display text-lg font-extrabold text-chefi"
                    aria-hidden="true">
                    {rating.reactions[shown]}
                  </motion.p>
                )}
              </AnimatePresence>
              <div role="radiogroup" aria-labelledby="rate-label" className="flex gap-2 sm:gap-3" onKeyDown={onKey} onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map(n => {
                  const on = n <= shown
                  return (
                    <button key={n} ref={el => { btns.current[n - 1] = el }} role="radio" aria-checked={value === n}
                      aria-label={`${n} spatula${n > 1 ? 's' : ''}: ${rating.reactions[n]}`}
                      tabIndex={value ? (value === n ? 0 : -1) : n === 1 ? 0 : -1}
                      onClick={() => pick(n)} onMouseEnter={() => setHover(n)}
                      className="grid h-24 w-12 place-items-center rounded-2xl transition-colors hover:bg-white/10 sm:h-28 sm:w-16">
                      <motion.span key={on ? `on-${n}-${value}` : `off-${n}`}
                        initial={on ? { rotate: -180, y: -16, scale: 0.6 } : false}
                        animate={{ rotate: 0, y: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 14, delay: on && !hover ? (n - 1) * 0.06 : 0 }}
                        className={on ? 'text-gold' : 'text-white/25'}>
                        <Spatula className="h-16 w-auto sm:h-20" stroke={on ? '#070D4D' : undefined} />
                      </motion.span>
                    </button>
                  )
                })}
              </div>
            </div>
            <p className="mt-6 text-sm text-chefi-soft" aria-live="polite">
              {value ? `You gave ${value} spatula${value > 1 ? 's' : ''}. ${rating.reactions[value]}` : 'Tap a spatula to rate. Try 5.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5 text-sm">
              <span className="text-chefi-soft">Average from verified hires (sample)</span>
              <MiniRating value={4.6} light />
            </div>
          </Tilt>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Transparency: redaction bars slide away ---------- */

function TField({ f, i }: { f: typeof transparency.fields[number]; i: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.8 })
  const [hovered, setHovered] = useState(false)
  const open = inView || hovered
  return (
    <div ref={ref} onMouseEnter={() => setHovered(true)} className="grid gap-2 border-b border-chefi/10 py-4 last:border-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-6">
      <div>
        <p className="text-sm font-semibold text-chefi-ink/60">{f.label}</p>
        <p className="relative mt-1 inline-block text-lg font-bold text-chefi-ink">
          {f.value}
          <motion.span className="absolute -inset-x-1 inset-y-0 origin-right rounded bg-chefi" aria-hidden="true"
            initial={{ scaleX: 1 }} animate={{ scaleX: open ? 0 : 1 }} transition={{ duration: 0.6, delay: hovered ? 0 : i * 0.35, ease: [0.7, 0, 0.3, 1] }} />
        </p>
      </div>
      {f.stat ? (
        <p className="text-chefi-ink/70"><b className="font-display text-2xl font-extrabold text-chefi">{f.stat}</b> {f.why}</p>
      ) : <span className="hidden sm:block" />}
    </div>
  )
}

export function Transparency() {
  const ref = useRef(null)
  const done = useInView(ref, { once: true, amount: 0.6 })
  return (
    <section className="band bg-white">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <SectionHead title={transparency.title} sub={transparency.sub} />
        <Reveal>
          <div ref={ref} className="relative rounded-[28px] bg-white p-6 shadow-[0_24px_60px_-28px_rgba(7,13,77,.45)] ring-1 ring-chefi/10 sm:p-8">
            <div className="mt-6 mb-2 flex items-center gap-3 sm:mt-0">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-chefi font-display font-extrabold text-white">FC</span>
              <div><p className="font-bold">Line cook</p><p className="text-sm text-chefi-ink/60">Fogón Central · sample post</p></div>
            </div>
            {transparency.fields.map((f, i) => <TField key={f.label} f={f} i={i} />)}
            <motion.p className="absolute -top-5 right-4 rotate-[-6deg] rounded-xl border-[3px] border-chefi bg-gold px-4 py-2 font-display text-sm font-extrabold text-chefi sm:-right-4"
              initial={{ scale: 2.2, opacity: 0, rotate: -20 }} animate={done ? { scale: 1, opacity: 1, rotate: -6 } : {}}
              transition={{ delay: 1.5, type: 'spring', stiffness: 300, damping: 16 }}>
              {transparency.stamp}
            </motion.p>
            <p className="mt-3 text-xs text-chefi-ink/60">{transparency.source}</p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Verified Talent: build a kitchen résumé live ---------- */

export function Talent() {
  const [role, setRole] = useState(talent.roles[0])
  const [skills, setSkills] = useState<string[]>(['Grill', 'Food safety'])
  const [years, setYears] = useState(3)
  const toggle = (s: string) => setSkills(k => (k.includes(s) ? k.filter(x => x !== s) : [...k, s]))
  const strength = Math.min(100, 30 + skills.length * 12 + (years > 0 ? 10 : 0))
  const chip = (on: boolean) =>
    `h-11 rounded-full px-4 text-sm font-semibold transition-[transform,background-color] active:scale-95 ${on ? 'bg-white text-chefi' : 'bg-white/10 text-white hover:bg-white/20'}`

  return (
    <section className="band bg-chefi text-white">
      <div className="wrap grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <SectionHead title={talent.title} sub={talent.sub} light />
          <fieldset className="mt-8">
            <legend className="mb-3 font-semibold">Your role</legend>
            <div className="flex flex-wrap gap-2">
              {talent.roles.map(r => <button key={r} aria-pressed={role === r} onClick={() => setRole(r)} className={chip(role === r)}>{r}</button>)}
            </div>
          </fieldset>
          <fieldset className="mt-6">
            <legend className="mb-3 font-semibold">Your skills</legend>
            <div className="flex flex-wrap gap-2">
              {talent.skills.map(s => <button key={s} aria-pressed={skills.includes(s)} onClick={() => toggle(s)} className={chip(skills.includes(s))}>{s}</button>)}
            </div>
          </fieldset>
          <label htmlFor="years" className="mt-6 block font-semibold">Years in kitchens: <span className="tabular-nums">{years}</span></label>
          <input id="years" type="range" min={0} max={15} value={years} onChange={e => setYears(+e.target.value)}
            className="mt-3 h-11 w-full max-w-md cursor-pointer accent-gold" />
          <p className="mt-6 max-w-lg text-sm text-chefi-soft">{talent.verifyNote}</p>
        </div>

        <Reveal>
          <Tilt className="overflow-hidden rounded-[28px] bg-white text-chefi-ink shadow-[0_30px_70px_-24px_rgba(0,0,0,.55)]">
            <div className="relative h-28 overflow-hidden bg-chefi-mid">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i} className="absolute text-white/15" style={{ left: `${i * 12}%`, top: i % 2 ? 30 : -6, rotate: `${i % 2 ? 25 : -20}deg` }}>
                  <Spatula className="h-16 w-auto" />
                </span>
              ))}
            </div>
            <div className="px-6 pb-7">
              <div className="relative -mt-11 grid h-22 w-22 place-items-center rounded-full border-4 border-white bg-chefi font-display text-2xl font-extrabold text-white">You</div>
              <p className="mt-3 text-sm font-semibold text-chefi-ink/60">{talent.profileHint}</p>
              <AnimatePresence mode="wait">
                <motion.p key={role + years} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="font-display text-2xl font-extrabold tracking-tight">
                  {role} · {years} {years === 1 ? 'year' : 'years'} experience
                </motion.p>
              </AnimatePresence>
              <p className="mt-1 text-chefi-ink/70">Colombia · <span className="font-semibold text-chefi">Open to work</span></p>

              <div className="mt-5">
                <div className="flex justify-between text-sm font-semibold"><span>Profile strength</span><span className="tabular-nums">{strength}%</span></div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-chefi-wash">
                  <motion.div className="h-full origin-left rounded-full bg-chefi" animate={{ scaleX: strength / 100 }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
                </div>
              </div>

              <p className="mt-6 text-sm font-semibold text-chefi-ink/60">Skills</p>
              <div className="mt-2 flex min-h-11 flex-wrap gap-2">
                <AnimatePresence>
                  {skills.map(s => (
                    <motion.span key={s} layout initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-chefi px-3 py-1.5 text-sm font-bold text-white">
                      <Spatula className="h-3.5 w-auto text-gold" /> {s}
                    </motion.span>
                  ))}
                </AnimatePresence>
                {!skills.length && <span className="text-sm text-chefi-ink/50">Pick a skill to add a badge.</span>}
              </div>

              <div className="mt-6 rounded-2xl border-2 border-dashed border-chefi/25 p-4">
                <p className="font-bold">Certification check</p>
                <p className="text-sm text-chefi-ink/70">Verified badges arrive with our training partners. Planned, not live yet.</p>
              </div>
            </div>
          </Tilt>
        </Reveal>
      </div>
    </section>
  )
}
