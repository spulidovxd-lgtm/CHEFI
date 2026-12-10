import { useRef, useState, type KeyboardEvent } from 'react'
import { motion, useInView } from 'framer-motion'
import { compare, progress, pricing, model, team, finalCta, sources, nav, meta } from '../content'
import { Logo, Reveal, SectionHead, Spatula, Tilt, btn, confettiFrom } from '../ui'

/* ---------- Comparison table + markup chart ---------- */

export function Compare() {
  const chartRef = useRef(null)
  const inView = useInView(chartRef, { once: true, amount: 0.5 })
  const max = 40
  return (
    <section className="band bg-white">
      <div className="wrap">
        <SectionHead title={compare.title} sub={compare.sub} />

        {/* Desktop and tablet: real table */}
        <Reveal className="mt-10 hidden overflow-x-auto md:block">
          <table className="w-full border-separate border-spacing-0 text-left">
            <thead>
              <tr>
                <th scope="col" className="w-[22%] p-4" />
                {compare.columns.map((c, i) => (
                  <th key={c} scope="col" className={`p-4 font-display text-lg font-extrabold ${i === 0 ? 'rounded-t-3xl bg-chefi text-white' : 'text-chefi-ink'}`}>
                    {i === 0 ? <span className="inline-flex items-end">CHEF<Spatula className="ml-0.5 -mb-0.5 h-6 w-auto text-gold" /></span> : c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compare.rows.map((r, ri) => (
                <tr key={r.label}>
                  <th scope="row" className="border-t border-chefi/10 p-4 font-semibold text-chefi-ink">{r.label}</th>
                  {r.cells.map((c, i) => (
                    <td key={i} className={`p-4 ${i === 0
                      ? `bg-chefi font-bold text-white ${ri === compare.rows.length - 1 ? 'rounded-b-3xl' : ''} border-t border-white/15`
                      : 'border-t border-chefi/10 text-chefi-ink/75'}`}>
                      {i === 0 && <span className="mr-1.5 text-gold" aria-hidden="true">✓</span>}{c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        {/* Phone: stacked cards, one per row */}
        <div className="mt-8 space-y-3 md:hidden">
          {compare.rows.map(r => (
            <Reveal key={r.label} className="rounded-3xl bg-chefi-wash p-5">
              <p className="font-display text-lg font-extrabold">{r.label}</p>
              <dl className="mt-3 space-y-2">
                {r.cells.map((c, i) => (
                  <div key={i} className={`flex justify-between gap-4 rounded-xl px-3 py-2 ${i === 0 ? 'bg-chefi text-white' : 'bg-white'}`}>
                    <dt className="font-semibold">{compare.columns[i]}</dt>
                    <dd className={`text-right ${i === 0 ? 'font-bold' : 'text-chefi-ink/75'}`}>{c}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-xs text-chefi-ink/60">{compare.legend}</p>

        <Reveal className="mt-14 rounded-[28px] bg-chefi-wash p-6 sm:p-10">
          <p className="font-display text-2xl font-extrabold">{compare.chartTitle}</p>
          <div ref={chartRef} className="mt-6 space-y-5">
            {compare.bars.map((b, i) => {
              const chefi = b.value === 0
              return (
                <div key={b.label} className="grid items-center gap-2 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_4rem] sm:gap-4">
                  <span className={`font-semibold ${chefi ? 'text-chefi' : 'text-chefi-ink/80'}`}>{b.label}</span>
                  <div className="h-9 rounded-full bg-white">
                    <motion.div className={`h-full origin-left rounded-full ${chefi ? 'bg-gold' : 'bg-chefi'}`}
                      style={{ width: chefi ? '2.25rem' : `${(b.value / max) * 100}%` }}
                      initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}} transition={{ duration: 0.9, delay: i * 0.15, ease: 'easeOut' }} />
                  </div>
                  <span className="font-display text-2xl font-extrabold tabular-nums sm:text-right">{b.value}%</span>
                </div>
              )
            })}
          </div>
          <p className="mt-5 text-sm text-chefi-ink/60">Chefi charges a flat membership, so nothing is added on top of a cook’s wage.</p>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Progress timeline + roadmap ---------- */

export function Progress() {
  const items = [...progress.done.map(t => ({ t, done: true })), ...progress.next.map(t => ({ t, done: false }))]
  return (
    <section id="progress" className="band bg-chefi-wash">
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <SectionHead title={progress.title} sub={progress.sub} />
          <Reveal className="mt-10 rounded-[28px] bg-chefi p-6 text-white sm:p-8">
            <p className="font-display text-xl font-extrabold">Roadmap</p>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3">
              {progress.roadmap.map((r, i) => (
                <li key={r} className={`relative rounded-2xl p-4 ${i === 0 ? 'bg-white text-chefi' : 'bg-white/10'}`}>
                  {i === 0 && <Spatula className="absolute -top-4 right-3 h-9 w-auto rotate-12 text-gold" stroke="#070D4D" />}
                  <p className="text-xs font-semibold opacity-70">{i === 0 ? 'First' : i === 1 ? 'Then' : 'Later'}</p>
                  <p className="font-bold">{r}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
        <ol className="relative space-y-4 before:absolute before:top-4 before:bottom-4 before:left-[19px] before:w-0.5 before:bg-chefi/20">
          {items.map((it, i) => (
            <Reveal key={it.t} delay={i * 0.05}>
              <li className="relative flex gap-4">
                <span className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${it.done ? 'bg-chefi text-white' : 'border-2 border-chefi bg-white text-chefi'}`}
                  aria-label={it.done ? 'Done' : 'Next'}>
                  {it.done ? '✓' : '⏳'}
                </span>
                <p className={`rounded-2xl p-4 leading-snug ${it.done ? 'bg-white font-medium' : 'border-2 border-dashed border-chefi/25 bg-transparent'}`}>
                  {!it.done && <b className="text-chefi">Next: </b>}{it.t}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- Pricing ---------- */

export function Pricing() {
  const [annual, setAnnual] = useState(false)
  const onKey = (e: KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    setAnnual(!annual)
    e.currentTarget.querySelectorAll<HTMLElement>('[role=radio]')[annual ? 0 : 1]?.focus()
  }
  return (
    <section id="pricing" className="band bg-white">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead title={pricing.title} sub={pricing.sub} />
          <div role="radiogroup" aria-label="Billing period" onKeyDown={onKey} className="inline-flex rounded-full bg-chefi-wash p-1.5">
            {[false, true].map(a => (
              <button key={String(a)} role="radio" aria-checked={annual === a} tabIndex={annual === a ? 0 : -1} onClick={() => setAnnual(a)}
                className={`relative h-11 rounded-full px-5 font-bold transition-colors ${annual === a ? 'text-white' : 'text-chefi'}`}>
                {annual === a && <motion.span layoutId="bill-pill" className="absolute inset-0 rounded-full bg-chefi" />}
                <span className="relative">{a ? pricing.annual : pricing.monthly}</span>
              </button>
            ))}
          </div>
        </div>

        <Reveal className="mt-8 flex items-center gap-3 rounded-2xl bg-gold px-5 py-4 font-bold text-chefi">
          <Spatula className="h-6 w-auto shrink-0" /> {pricing.trial}
        </Reveal>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {pricing.plans.map((p, i) => {
            const paid = i > 0
            const dark = i === 1
            return (
              <Reveal key={p.name} delay={i * 0.08}>
                <Tilt className={`flex h-full flex-col rounded-[28px] p-7 ${dark ? 'bg-chefi text-white' : 'bg-chefi-wash text-chefi-ink'}`}>
                  <p className="font-display text-xl font-extrabold">{p.name}</p>
                  <p className={`mt-1 text-sm ${dark ? 'text-chefi-soft' : 'text-chefi-ink/70'}`}>{p.for}</p>
                  <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
                    <span className="font-display text-4xl font-extrabold tracking-tight whitespace-nowrap">{p.price}</span>
                    <span className={dark ? 'text-chefi-soft' : 'text-chefi-ink/70'}>{p.unit}</span>
                  </p>
                  <p className={`mt-1 h-5 text-sm ${dark ? 'text-chefi-soft' : 'text-chefi-ink/70'}`}>
                    {paid ? (annual ? `${pricing.annualNote} · billed yearly` : p.usd) : ''}
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {p.features.map(f => (
                      <li key={f} className="flex gap-2.5"><span className={dark ? 'text-gold' : 'text-chefi'} aria-hidden="true">✓</span>{f}</li>
                    ))}
                  </ul>
                  <a href={i === 0 ? '#join-pro' : '#join-restaurant'} onClick={confettiFrom} className={`${btn.base} mt-8 ${dark ? btn.light : btn.primary}`}>{p.cta}</a>
                </Tilt>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="font-display text-xl font-extrabold text-chefi">{pricing.footnote}</p>
          <p className="text-sm text-chefi-ink/70">Pay with <b>{pricing.payments.join(' · ')}</b></p>
        </div>
      </div>
    </section>
  )
}

/* ---------- Business model, team, final CTA, footer ---------- */

export function Model() {
  return (
    <section className="band bg-chefi text-white">
      <div className="wrap">
        <SectionHead title={model.title} sub={model.sub} light />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {model.cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <Tilt className={`h-full rounded-3xl p-6 ${i === 2 ? 'bg-white text-chefi-ink' : 'bg-white/10'}`}>
                <p className="font-display text-xl font-extrabold">{c.title}</p>
                <p className={`mt-2 ${i === 2 ? 'text-chefi-ink/75' : 'text-chefi-soft'}`}>{c.text}</p>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Team() {
  return (
    <section className="band bg-white py-16 sm:py-20">
      <Reveal className="wrap flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-chefi text-white"><Spatula className="h-10 w-auto" /></span>
        <p className="max-w-3xl font-display text-[clamp(1.4rem,1.5vw+1rem,2rem)] leading-tight font-extrabold text-balance">{team.line}</p>
        {/* TEAM PLACEHOLDER: add team members (name, role, skills) here once the team decides to show them. */}
      </Reveal>
    </section>
  )
}

export function FinalCta() {
  return (
    <section id="start" className="relative overflow-hidden bg-chefi text-white">
      <div className="pointer-events-none absolute -left-10 top-1/2 -translate-y-1/2 text-white/[0.06]" aria-hidden="true"><Spatula className="h-[520px] w-auto -rotate-12" /></div>
      <div className="pointer-events-none absolute -right-10 top-1/2 -translate-y-1/2 text-white/[0.06]" aria-hidden="true"><Spatula className="h-[520px] w-auto rotate-12" /></div>
      <div className="band wrap relative text-center">
        <Reveal>
          <h2 className="mx-auto max-w-4xl font-display text-[clamp(2.6rem,5vw+1rem,5rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance">{finalCta.title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-chefi-soft">{finalCta.sub}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href="#join-restaurant" onClick={confettiFrom} className={`${btn.base} ${btn.light} h-14 px-7 text-base`}>{nav.hire}</a>
            <a href="#join-pro" onClick={confettiFrom} className={`${btn.base} ${btn.ghost} h-14 px-7 text-base`}>{nav.work}</a>
          </div>
          {/* WHATSAPP PLACEHOLDER: replace href="#" with the team's wa.me link. */}
          <a href="#" className="mt-7 inline-block font-semibold text-white underline decoration-gold decoration-2 underline-offset-4 hover:text-gold">{finalCta.whatsapp}</a>
        </Reveal>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="bg-chefi-deep px-[max(5vw,16px)] py-14 text-white">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div>
          <Logo className="text-4xl text-white" />
          <p className="mt-3 text-chefi-soft">{meta.tagline} · {meta.spanishLine}</p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {nav.links.map(l => <li key={l.href}><a className="text-white/80 hover:text-gold" href={l.href}>{l.label}</a></li>)}
          </ul>
          <p className="mt-8 text-xs text-white/50">Psst: type “chef” anywhere on this page.</p>
        </div>
        <div>
          <p className="font-display text-lg font-extrabold">Sources</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-white/75">
            {sources.map(s => (
              <li key={s.text}>{s.href ? <a className="underline decoration-white/30 underline-offset-2 hover:text-gold" href={s.href} target="_blank" rel="noreferrer">{s.text}</a> : s.text}</li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-white/50">App screens on this page are a prototype preview with sample listings. Revenue figures are projections.</p>
        </div>
      </div>
    </footer>
  )
}
