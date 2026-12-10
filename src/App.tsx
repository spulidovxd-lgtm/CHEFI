import { MotionConfig } from 'framer-motion'
import Landing from './Landing'
import { AppShell } from './app/Shell'
import { useHash } from './app/store'
import { ConfettiLayer, FlipToast, useEasterEgg } from './ui'

const APP = ['', 'credits', 'join', 'join-pro', 'join-restaurant', 'me', 'jobs', 'post', 'network', 'messages']
const isApp = (h: string) => APP.includes(h) || /^(p|job|chat)-./.test(h)

export default function App() {
  useEasterEgg()
  const hash = useHash()
  return (
    // reducedMotion="user": every Framer animation becomes a static state when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      {isApp(hash) ? <AppShell route={hash} /> : <Landing />}
      <ConfettiLayer />
      <FlipToast />
    </MotionConfig>
  )
}
