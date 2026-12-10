import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react'
import {
  animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, AnimatePresence,
} from 'framer-motion'

// Slotted spatula, the brand mark. One path with evenodd cut-outs so it works on any background.
const SPATULA_D =
  'M9 3H31Q36 3 35.6 8L34 38Q33.5 44 29 48Q23.5 53 23 60L23.6 112Q23.6 117 20 117Q16.4 117 16.4 112L17 60Q16.5 53 11 48Q6.5 44 6 38L4.4 8Q4 3 9 3Z' +
  'M12.5 11.5a1.5 1.5 0 0 1 3 0v21a1.5 1.5 0 0 1-3 0z' +
  'M18.5 11.5a1.5 1.5 0 0 1 3 0v21a1.5 1.5 0 0 1-3 0z' +
  'M24.5 11.5a1.5 1.5 0 0 1 3 0v21a1.5 1.5 0 0 1-3 0z' +
  'M18 110a2 2 0 1 0 4 0a2 2 0 1 0-4 0z'

export function Spatula({ className = '', stroke }: { className?: string; stroke?: string }) {
  return (
    <svg viewBox="0 0 40 120" className={`spatula ${className}`} aria-hidden="true">
      <path d={SPATULA_D} fill="currentColor" fillRule="evenodd" stroke={stroke} strokeWidth={stroke ? 2.5 : 0} />
    </svg>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  const clicks = useRef<number[]>([])
  const onClick = () => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter(t => now - t < 2000), now]
    if (clicks.current.length >= 5) { clicks.current = []; flipAll() }
  }
  return (
    <a href="#top" onClick={onClick} aria-label="Chefi, back to top"
      className={`inline-flex items-end font-display font-extrabold leading-none tracking-[-0.04em] ${className}`}>
      <span>CHEF</span>
      <Spatula className="ml-[0.06em] -mb-[0.16em] h-[1.3em] w-auto" />
    </a>
  )
}

// Buttons: squish on press (active:scale), gold on hover for the main CTA.
export const btn = {
  base: 'inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold whitespace-nowrap transition-[transform,background-color,color] duration-150 active:scale-95 cursor-pointer',
  primary: 'bg-chefi text-white hover:bg-gold hover:text-chefi',
  outline: 'border-2 border-chefi text-chefi hover:bg-chefi-wash',
  light: 'bg-white text-chefi hover:bg-gold',
  ghost: 'border-2 border-white/80 text-white hover:bg-white/10',
}

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.div>
  )
}

export function SectionHead({ title, sub, light = false, className = '' }: { title: string; sub: string; light?: boolean; className?: string }) {
  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <h2 className={`font-display text-[clamp(2rem,3.2vw+1rem,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance ${light ? 'text-white' : 'text-chefi-ink'}`}>{title}</h2>
      <p className={`mt-4 text-lg leading-relaxed ${light ? 'text-chefi-soft' : 'text-chefi-ink/75'}`}>{sub}</p>
    </Reveal>
  )
}

export function CountUp({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [n, setN] = useState(value)
  useEffect(() => {
    if (!inView || reduce) return
    const c = animate(0, value, { duration: 1.6, ease: 'easeOut', onUpdate: v => setN(Math.round(v)) })
    return () => c.stop()
  }, [inView, reduce, value])
  return <span ref={ref} className="tabular-nums">{prefix}{n.toLocaleString('en-US')}{suffix}</span>
}

// Card that leans toward the pointer.
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion()
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 })
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 })
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 10)
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10)
  }
  return (
    <motion.div className={className} style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={move} onPointerLeave={() => { rx.set(0); ry.set(0) }}>
      {children}
    </motion.div>
  )
}

// ---- Global fun: confetti, flip-every-spatula easter egg, cursor spatula ----

export function fireConfetti(x = window.innerWidth / 2, y = window.innerHeight / 2) {
  window.dispatchEvent(new CustomEvent('chefi:confetti', { detail: { x, y } }))
}

export function confettiFrom(e: { clientX: number; clientY: number }) {
  fireConfetti(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2)
}

export function flipAll() {
  const el = document.documentElement
  el.classList.remove('flip-all')
  void el.offsetWidth // restart the CSS animation
  el.classList.add('flip-all')
  window.dispatchEvent(new Event('chefi:flip'))
  setTimeout(() => el.classList.remove('flip-all'), 1300)
}

type Burst = { id: number; x: number; y: number; bits: { dx: number; dy: number; r: number; s: number; gold: boolean }[] }

export function ConfettiLayer() {
  const reduce = useReducedMotion()
  const [bursts, setBursts] = useState<Burst[]>([])
  useEffect(() => {
    const on = (e: Event) => {
      if (reduce) return
      const { x, y } = (e as CustomEvent).detail
      const id = Date.now() + Math.random()
      const bits = Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + Math.random() * 0.4
        const d = 90 + Math.random() * 140
        return { dx: Math.cos(a) * d, dy: Math.sin(a) * d - 60, r: Math.random() * 720 - 360, s: 0.6 + Math.random() * 0.7, gold: i % 3 === 0 }
      })
      setBursts(b => [...b, { id, x, y, bits }])
      setTimeout(() => setBursts(b => b.filter(t => t.id !== id)), 1400)
    }
    window.addEventListener('chefi:confetti', on)
    return () => window.removeEventListener('chefi:confetti', on)
  }, [reduce])
  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
      {bursts.map(b => b.bits.map((t, i) => (
        <motion.div key={`${b.id}-${i}`} className={`absolute ${t.gold ? 'text-gold' : 'text-chefi'}`}
          style={{ left: b.x, top: b.y }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: t.s }}
          animate={{ x: t.dx, y: [0, t.dy, t.dy + 160], rotate: t.r, opacity: [1, 1, 0] }}
          transition={{ duration: 1.3, ease: 'easeOut' }}>
          <Spatula className="h-6 w-auto" stroke={t.gold ? '#0C198D' : undefined} />
        </motion.div>
      )))}
    </div>
  )
}

export function FlipToast() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const on = () => { setShow(true); clearTimeout(t); t = setTimeout(() => setShow(false), 1800) }
    window.addEventListener('chefi:flip', on)
    return () => { window.removeEventListener('chefi:flip', on); clearTimeout(t) }
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center" role="status" aria-live="polite">
      <AnimatePresence>
        {show && (
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            className="rounded-full bg-chefi px-6 py-3 font-display text-lg font-extrabold text-white shadow-xl">
            Yes, chef!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Typing "chef" anywhere (outside form fields) flips every spatula.
export function useEasterEgg() {
  useEffect(() => {
    let buf = ''
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [contenteditable]') || e.key.length !== 1) return
      buf = (buf + e.key.toLowerCase()).slice(-4)
      if (buf === 'chef') flipAll()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
}

// Small spatula that trails the mouse. Desktop pointer only, never with reduced motion.
export function CursorSpatula() {
  const reduce = useReducedMotion()
  const [on, setOn] = useState(false)
  const x = useSpring(-100, { stiffness: 350, damping: 30 })
  const y = useSpring(-100, { stiffness: 350, damping: 30 })
  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return
    setOn(true)
    const move = (e: PointerEvent) => { x.set(e.clientX + 14); y.set(e.clientY + 10) }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [reduce, x, y])
  if (!on) return null
  return (
    <motion.div className="pointer-events-none fixed left-0 top-0 z-[80] text-gold drop-shadow" style={{ x, y, rotate: 25 }} aria-hidden="true">
      <Spatula className="h-7 w-auto" stroke="#0C198D" />
    </motion.div>
  )
}
