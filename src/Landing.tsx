import { useEffect } from 'react'
import { Nav, Hero } from './sections/Hero'
import { Problem, TwoSides, SpatulaRating, Transparency, Talent } from './sections/Story'
import { Compare, Progress, Pricing, Model, Team, FinalCta, Footer } from './sections/Business'

// "Get to know Chefi": the original story page, now reached from #about or any section anchor.
export default function Landing() {
  useEffect(() => {
    // Coming from the app the section did not exist when the hash changed, so jump to it once mounted.
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [])
  return (
    <>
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
    </>
  )
}
