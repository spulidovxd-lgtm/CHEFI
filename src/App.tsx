import { MotionConfig } from 'framer-motion'
import { Nav, Hero } from './sections/Hero'
import { Problem, TwoSides, SpatulaRating, Transparency, Talent } from './sections/Story'
import { Compare, Progress, Pricing, Model, Team, FinalCta, Footer } from './sections/Business'
import { ConfettiLayer, CursorSpatula, FlipToast, useEasterEgg } from './ui'

export default function App() {
  useEasterEgg()
  return (
    // reducedMotion="user": every Framer animation becomes a static state when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-chefi">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Problem />
        <TwoSides />
        <SpatulaRating />
        <Transparency />
        <Talent />
        <Compare />
        <Progress />
        <Pricing />
        <Model />
        <Team />
        <FinalCta />
      </main>
      <Footer />
      <ConfettiLayer />
      <FlipToast />
      <CursorSpatula />
    </MotionConfig>
  )
}
