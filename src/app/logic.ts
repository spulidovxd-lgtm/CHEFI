// Chefi app data model and pure helpers. No browser APIs here, so scripts/logic.check.ts can test it in Node.

export type Role = 'pro' | 'restaurant'
export type Contract = 'Full-time' | 'Part-time' | 'Weekend / events'
export type AppStatus = 'Sent' | 'Viewed' | 'Interview' | 'Hired' | 'Declined'

export type Experience = { place: string; role: string; years: number }

export type User = {
  id: string
  role: Role
  name: string
  city: string
  about: string
  phone: string // calls and WhatsApp, digits only with country code (57…)
  sample?: boolean
  createdAt: number
  // professional
  headline: string
  years: number
  skills: string[]
  availability: Contract[]
  experience: Experience[]
  certs: string[]
  resume?: { name: string; size: number; type: string }
  // restaurant
  kind: string
  rating?: number // spatulas, only shown for sample restaurants until verified hires rate
}

export type Job = {
  id: string
  restaurantId: string
  role: string
  pay: number // COP
  payUnit: 'month' | 'shift'
  schedule: string
  contract: Contract
  duties: string
  perks: string[]
  open: boolean
  createdAt: number
}

export type Application = { id: string; jobId: string; proId: string; status: AppStatus; createdAt: number }
export type Meet = { when: string; place: string }
export type Message = { id: string; from: string; to: string; text: string; at: number; read: boolean; meet?: Meet }
export type Connection = { id: string; from: string; to: string; accepted: boolean }

export type PostTag = 'dish' | 'tip' | 'hiring' | 'shift'
export type Reaction = '🔥' | '👨‍🍳' | '🤤'
export type Post = { id: string; author: string; text: string; tag: PostTag; emoji?: string; at: number; reacts: Record<string, Reaction> }

export type State = {
  v: 2
  me: string | null
  users: User[]
  jobs: Job[]
  apps: Application[]
  messages: Message[]
  connections: Connection[]
  posts: Post[]
}

export const SKILLS = ['Grill', 'Pastry', 'Food safety', 'Knife skills', 'Sauces', 'Bakery', 'Barista', 'Mixology', 'Wine service', 'Customer service', 'Prep', 'Dishwashing']
export const CONTRACTS: Contract[] = ['Full-time', 'Part-time', 'Weekend / events']
export const TRIAL_VACANCIES = 2
export const PERKS = ['Family meal', 'Tips shared', 'Transport at night', 'Training plan', 'Uniform included', 'Two days off in a row']
export const TAGS: Record<PostTag, { label: string; emoji: string; tile: string }> = {
  dish: { label: 'Dish', emoji: '🍳', tile: 'bg-gradient-to-br from-[#FFC83D] via-[#FF9F43] to-[#FF6B4A]' },
  tip: { label: 'Kitchen tip', emoji: '💡', tile: 'bg-gradient-to-br from-[#3343C4] to-[#0C198D]' },
  hiring: { label: 'Hiring', emoji: '📢', tile: 'bg-gradient-to-br from-[#0C198D] via-[#3343C4] to-[#7B61FF]' },
  shift: { label: 'Shift life', emoji: '⏱️', tile: 'bg-gradient-to-br from-[#0A1033] to-[#3343C4]' },
}
export const REACTIONS: { r: Reaction; label: string }[] = [{ r: '🔥', label: 'Fire' }, { r: '👨‍🍳', label: 'Chef’s kiss' }, { r: '🤤', label: 'Yum' }]
export const DISH_EMOJIS = ['🍳', '🥐', '🍲', '🍜', '🥩', '🧁', '🍹', '☕', '🌮', '🐟']

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

export const cop = (n: number) => 'COP ' + n.toLocaleString('en-US')
export const payLabel = (j: Pick<Job, 'pay' | 'payUnit'>) => `${cop(j.pay)} / ${j.payUnit}`

export function blankUser(role: Role, name: string, city: string): User {
  return {
    id: uid(), role, name: name.trim(), city: city.trim(), about: '', phone: '', createdAt: Date.now(),
    headline: '', years: 0, skills: [], availability: [], experience: [], certs: [], kind: '',
  }
}

// Profile strength drives the meter and the "finish your profile" checklist.
export function checklist(u: User): { label: string; done: boolean }[] {
  return u.role === 'pro'
    ? [
        { label: 'Add your role', done: !!u.headline },
        { label: 'Add 3 or more skills', done: u.skills.length >= 3 },
        { label: 'Write a short about', done: u.about.trim().length >= 20 },
        { label: 'Add experience', done: u.experience.length > 0 },
        { label: 'Upload your résumé', done: !!u.resume },
        { label: 'Add your phone number', done: u.phone.length >= 7 },
      ]
    : [
        { label: 'Add restaurant type', done: !!u.kind },
        { label: 'Describe your kitchen', done: u.about.trim().length >= 20 },
        { label: 'Add your phone number', done: u.phone.length >= 7 },
      ]
}
export const strength = (u: User) => {
  const c = checklist(u)
  return Math.round((c.filter(x => x.done).length / c.length) * 100)
}

export type JobFilter = { q: string; contract: Contract | ''; minPay: number; minRating: number }

export function filterJobs(s: State, f: JobFilter): Job[] {
  const q = f.q.trim().toLowerCase()
  return s.jobs
    .filter(j => j.open)
    .filter(j => {
      const r = s.users.find(u => u.id === j.restaurantId)
      if (!r) return false
      if (f.contract && j.contract !== f.contract) return false
      if (f.minPay && (j.payUnit !== 'month' || j.pay < f.minPay)) return false
      if (f.minRating && (r.rating ?? 0) < f.minRating) return false
      return !q || [j.role, j.duties, j.schedule, r.name, r.city, ...j.perks].join(' ').toLowerCase().includes(q)
    })
    .sort((a, b) => b.createdAt - a.createdAt)
}

export type TalentFilter = { q: string; skill: string; contract: Contract | '' }

export function filterTalent(s: State, f: TalentFilter): User[] {
  const q = f.q.trim().toLowerCase()
  return s.users
    .filter(u => u.role === 'pro')
    .filter(u => (!f.skill || u.skills.includes(f.skill)) && (!f.contract || u.availability.includes(f.contract)))
    .filter(u => !q || [u.name, u.headline, u.city, u.about, ...u.skills].join(' ').toLowerCase().includes(q))
    .sort((a, b) => strength(b) - strength(a))
}

export const openVacancies = (s: State, restaurantId: string) => s.jobs.filter(j => j.restaurantId === restaurantId && j.open).length

export type Thread = { other: string; last: Message; unread: number }

export function threads(messages: Message[], me: string): Thread[] {
  const map = new Map<string, Thread>()
  for (const m of messages) {
    if (m.from !== me && m.to !== me) continue
    const other = m.from === me ? m.to : m.from
    const t = map.get(other) ?? { other, last: m, unread: 0 }
    if (m.at >= t.last.at) t.last = m
    if (m.to === me && !m.read) t.unread++
    map.set(other, t)
  }
  return [...map.values()].sort((a, b) => b.last.at - a.last.at)
}

export const connectionBetween = (s: State, a: string, b: string) =>
  s.connections.find(c => (c.from === a && c.to === b) || (c.from === b && c.to === a))

export const connectionCount = (s: State, id: string) =>
  s.connections.filter(c => c.accepted && (c.from === id || c.to === id)).length

const digits = (phone: string) => phone.replace(/\D/g, '')
export const waLink = (phone: string, text = '') => `https://wa.me/${digits(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export const telLink = (phone: string) => `tel:+${digits(phone)}`
export const smsLink = (phone: string) => `sms:+${digits(phone)}`
// Colombian mobiles are often typed without the country code: 300 123 4567 -> 573001234567.
export function normalizePhone(raw: string): string | null {
  const d = digits(raw)
  if (!d) return ''
  const full = d.length === 10 && d.startsWith('3') ? '57' + d : d
  return full.length >= 8 && full.length <= 15 ? full : null
}

// Restaurant numbers are public business lines. A professional's number shows only to themselves,
// their connections, and restaurants they applied to.
export function canSeePhone(s: State, viewerId: string, target: User) {
  if (target.role === 'restaurant' || target.id === viewerId) return true
  if (s.connections.some(c => c.accepted && ((c.from === viewerId && c.to === target.id) || (c.to === viewerId && c.from === target.id)))) return true
  return s.apps.some(a => a.proId === target.id && s.jobs.find(j => j.id === a.jobId)?.restaurantId === viewerId)
}
export function phoneLabel(phone: string) {
  const d = digits(phone)
  return d.length === 12 && d.startsWith('57') ? `+57 ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : `+${d}`
}

// One reaction per person: tapping yours again removes it, tapping another switches it.
export function toggleReact(p: Post, userId: string, r: Reaction): Post {
  const reacts = { ...p.reacts }
  if (reacts[userId] === r) delete reacts[userId]
  else reacts[userId] = r
  return { ...p, reacts }
}

/* ---------- Badges and kitchen level: unlocked by using the app ---------- */

export type Badge = { emoji: string; label: string; hint: string; earned: boolean }
export function badges(s: State, u: User): Badge[] {
  const conns = connectionCount(s, u.id)
  const posted = s.posts.some(p => p.author === u.id)
  if (u.role === 'pro') {
    const apps = s.apps.filter(a => a.proId === u.id)
    return [
      { emoji: '📄', label: 'Résumé ready', hint: 'Upload your résumé', earned: !!u.resume },
      { emoji: '🔪', label: 'Skill stack', hint: 'Add 3 or more skills', earned: u.skills.length >= 3 },
      { emoji: '🚀', label: 'First move', hint: 'Apply to a job', earned: apps.length > 0 },
      { emoji: '🤝', label: 'Crew builder', hint: 'Get 3 connections', earned: conns >= 3 },
      { emoji: '🔥', label: 'On the feed', hint: 'Share a post', earned: posted },
      { emoji: '🏆', label: 'Hired', hint: 'Get hired through Chefi', earned: apps.some(a => a.status === 'Hired') },
    ]
  }
  const mine = new Set(s.jobs.filter(j => j.restaurantId === u.id).map(j => j.id))
  return [
    { emoji: '📢', label: 'Now hiring', hint: 'Post a vacancy', earned: mine.size > 0 },
    { emoji: '📞', label: 'Reachable', hint: 'Add a phone number', earned: u.phone.length >= 7 },
    { emoji: '💬', label: 'Fast replies', hint: 'Send 3 messages', earned: s.messages.filter(m => m.from === u.id).length >= 3 },
    { emoji: '🤝', label: 'Crew builder', hint: 'Get 3 connections', earned: conns >= 3 },
    { emoji: '🔥', label: 'On the feed', hint: 'Share a post', earned: posted },
    { emoji: '🏆', label: 'First hire', hint: 'Mark an applicant as Hired', earned: s.apps.some(a => mine.has(a.jobId) && a.status === 'Hired') },
  ]
}
const LEVELS = { pro: ['Commis', 'Line cook', 'Sous chef', 'Head chef'], restaurant: ['New spot', 'Rising kitchen', 'Crew favorite', 'Chefi star'] }
export function level(s: State, u: User) {
  const earned = badges(s, u).filter(b => b.earned).length
  return { name: LEVELS[u.role][Math.min(3, Math.floor(earned / 2))], earned, total: 6 }
}


/* ---------- Sample data, clearly marked as sample in the UI ---------- */

const hour = 3_600_000
const day = 24 * hour
// Fictional 555 numbers: sample contact buttons show a demo note instead of dialing.
const tel = (n: number) => `57300555${String(n).padStart(4, '0')}`

export function seed(now = Date.now()): State {
  const r = (id: string, name: string, city: string, kind: string, rating: number, phone: number, about: string): User => ({
    ...blankUser('restaurant', name, city), id, kind, rating, about, phone: tel(phone), sample: true, createdAt: now - 30 * day,
  })
  const p = (id: string, name: string, city: string, headline: string, years: number, skills: string[], availability: Contract[], phone: number, about: string, experience: Experience[], certs: string[] = []): User => ({
    ...blankUser('pro', name, city), id, headline, years, skills, availability, about, experience, certs, phone: tel(phone), sample: true, createdAt: now - 20 * day,
  })
  const j = (id: string, restaurantId: string, role: string, pay: number, payUnit: Job['payUnit'], schedule: string, contract: Contract, duties: string, perks: string[], ago: number): Job => ({
    id, restaurantId, role, pay, payUnit, schedule, contract, duties, perks, open: true, createdAt: now - ago * hour,
  })
  const a = (id: string, jobId: string, proId: string, status: AppStatus, ago: number): Application => ({ id, jobId, proId, status, createdAt: now - ago * hour })
  const m = (id: string, from: string, to: string, text: string, ago: number, read = true): Message => ({ id, from, to, text, at: now - ago * hour, read })
  const c = (id: string, from: string, to: string, accepted = true): Connection => ({ id, from, to, accepted })
  const post = (id: string, author: string, tag: PostTag, text: string, ago: number, emoji: string | undefined, reacts: Record<string, Reaction>): Post => ({ id, author, tag, text, emoji, at: now - ago * hour, reacts })

  return {
    v: 2,
    me: null,
    users: [
      r('s-fogon', 'Fogón Central', 'Cali', 'Colombian restaurant', 4.6, 101, 'Busy lunch kitchen near the center. Stable team, clear stations, family meal every shift.'),
      r('s-dulce', 'Dulce Masa Pastelería', 'Medellín', 'Bakery and pastry', 4.8, 102, 'Pastry shop that caters weddings and events on weekends.'),
      r('s-brasa', 'La Brasa Andina', 'Bogotá', 'Grill restaurant', 4.1, 103, 'Charcoal grill house with an open kitchen and a 70-seat dining room.'),
      r('s-tinto', 'Café Tinto & Pan', 'Cali', 'Café', 4.4, 104, 'Neighborhood café: coffee, bread and breakfast from 6am.'),
      r('s-mar', 'Mar de Leva', 'Cartagena', 'Seafood and ceviche bar', 4.7, 105, 'Ceviche bar by the old city walls. Young crew, good music at prep, fresh fish every morning.'),
      r('s-arepa', 'Arepa Lab', 'Barranquilla', 'Street food', 4.3, 106, 'Arepas, buñuelos and late-night snacks. Two food trucks and one counter.'),
      r('s-caoba', 'Hotel Caoba', 'Bogotá', 'Hotel kitchen', 4.5, 107, 'Breakfast buffet, room service and events. A real training plan for first jobs.'),
      r('s-nube', 'Ramen Nube', 'Medellín', 'Asian fusion', 4.2, 108, 'Ramen with Colombian twists. Open kitchen, counter seats, and we teach noodle making.'),
      p('s-andrea', 'Andrea M.', 'Cali', 'Line cook', 4, ['Grill', 'Food safety', 'Knife skills', 'Prep'], ['Full-time'], 201, 'Fast and tidy on the line. Looking for a kitchen with fixed shifts.', [{ place: 'Hotel restaurant', role: 'Line cook', years: 3 }, { place: 'Food truck', role: 'Cook', years: 1 }], ['Food handling course']),
      p('s-julian', 'Julián R.', 'Bogotá', 'Sous chef', 7, ['Sauces', 'Grill', 'Food safety', 'Knife skills'], ['Full-time'], 202, 'Ran the pass for a 120-cover dinner service. I train new cooks.', [{ place: 'Fine dining', role: 'Sous chef', years: 4 }, { place: 'Steakhouse', role: 'Grill cook', years: 3 }]),
      p('s-laura', 'Laura S.', 'Medellín', 'Culinary student', 0, ['Pastry', 'Bakery', 'Food safety'], ['Part-time', 'Weekend / events'], 203, 'Final-year culinary student. Available weekends and for events.', []),
      p('s-camilo', 'Camilo T.', 'Cali', 'Waiter', 3, ['Customer service', 'Wine service', 'Barista'], ['Full-time', 'Part-time'], 204, 'Friendly, bilingual service. Comfortable with busy nights.', [{ place: 'Bistro', role: 'Waiter', years: 3 }]),
      p('s-valen', 'Valentina P.', 'Medellín', 'Pastry chef', 5, ['Pastry', 'Bakery', 'Food safety', 'Prep'], ['Full-time', 'Weekend / events'], 205, 'Wedding cakes, laminated doughs and plated desserts. I love a clean bench.', [{ place: 'Hotel pastry kitchen', role: 'Pastry cook', years: 3 }, { place: 'Bakery', role: 'Baker', years: 2 }], ['Food handling course']),
      p('s-mateo', 'Mateo G.', 'Cartagena', 'Bartender', 1, ['Mixology', 'Customer service', 'Barista'], ['Part-time', 'Weekend / events'], 206, '19, fast hands, good vibes. Learning classic cocktails and specialty coffee.', [{ place: 'Beach club', role: 'Barback', years: 1 }]),
      p('s-sofia', 'Sofía L.', 'Cali', 'Barista', 2, ['Barista', 'Customer service', 'Bakery'], ['Full-time', 'Part-time'], 207, 'Latte art and the morning rush. Studying hospitality at night.', [{ place: 'Café chain', role: 'Barista', years: 2 }]),
      p('s-kevin', 'Kevin A.', 'Barranquilla', 'Kitchen assistant', 1, ['Dishwashing', 'Prep', 'Food safety'], ['Full-time'], 208, 'Started in dish, now doing prep. I want to grow into a line cook.', [{ place: 'Arepa stand', role: 'Kitchen assistant', years: 1 }]),
      p('s-dani', 'Daniela C.', 'Bogotá', 'Head chef', 12, ['Sauces', 'Knife skills', 'Food safety', 'Grill', 'Prep'], ['Full-time'], 209, 'Led kitchens of 15 cooks. Menu costing, training and calm services.', [{ place: 'Hotel restaurant', role: 'Head chef', years: 5 }, { place: 'Bistro', role: 'Sous chef', years: 4 }, { place: 'Catering', role: 'Cook', years: 3 }], ['Food handling course', 'Kitchen management course']),
    ],
    jobs: [
      j('s-j1', 's-fogon', 'Line cook', 1_800_000, 'month', 'Mon–Fri · 7:00am–3:00pm', 'Full-time', 'Grill and prep station for lunch service. Opening checklist and station cleaning.', ['Family meal', 'Two days off in a row'], 20),
      j('s-j2', 's-fogon', 'Kitchen assistant', 1_800_000, 'month', 'Tue–Sat · 2:00pm–10:00pm', 'Full-time', 'Prep, dishwashing and stock rotation for dinner service.', ['Family meal', 'Transport at night'], 70),
      j('s-j3', 's-dulce', 'Pastry assistant', 120_000, 'shift', 'Sat–Sun · events', 'Weekend / events', 'Help finish cakes and desserts for weddings and events.', ['Family meal'], 44),
      j('s-j4', 's-brasa', 'Grill cook', 2_200_000, 'month', 'Wed–Sun · 12:00pm–10:00pm', 'Full-time', 'Charcoal grill: steaks, chorizo and arepas.', ['Two days off in a row', 'Family meal'], 96),
      j('s-j5', 's-brasa', 'Waiter', 1_000_000, 'month', 'Fri–Sun · 5:00pm–11:00pm', 'Part-time', 'Dinner service for 70 seats.', ['Tips shared'], 140),
      j('s-j6', 's-tinto', 'Barista', 1_800_000, 'month', 'Mon–Sat · 6:00am–2:00pm', 'Full-time', 'Espresso bar and breakfast counter. We train you on our coffee.', ['Training plan', 'Uniform included'], 120),
      j('s-j7', 's-mar', 'Ceviche cook', 2_000_000, 'month', 'Tue–Sun · 10:00am–6:00pm', 'Full-time', 'Fish prep, ceviches and tiraditos for the bar. We teach the house recipes.', ['Family meal', 'Tips shared'], 3),
      j('s-j8', 's-mar', 'Bartender', 140_000, 'shift', 'Fri–Sat · 6:00pm–2:00am', 'Weekend / events', 'Cocktails and coconut lemonades for a busy night bar.', ['Tips shared', 'Transport at night'], 26),
      j('s-j9', 's-arepa', 'Arepa cook', 1_500_000, 'month', 'Thu–Mon · 5:00pm–12:00am', 'Part-time', 'Griddle station for the late-night food truck. Fast, fun and loud.', ['Family meal', 'Transport at night'], 50),
      j('s-j10', 's-caoba', 'Junior commis cook', 1_800_000, 'month', 'Mon–Fri · 6:00am–2:00pm', 'Full-time', 'Breakfast buffet and banquet prep. Training plan for first jobs: great for students.', ['Training plan', 'Uniform included', 'Family meal'], 8),
      j('s-j11', 's-caoba', 'Pastry cook', 2_100_000, 'month', 'Tue–Sat · 7:00am–3:00pm', 'Full-time', 'Hotel pastry: breads, viennoiserie and event desserts.', ['Uniform included', 'Family meal'], 160),
      j('s-j12', 's-nube', 'Noodle cook', 1_900_000, 'month', 'Wed–Sun · 12:00pm–9:00pm', 'Full-time', 'Noodles, broths and toppings. We teach you ramen from scratch.', ['Training plan', 'Family meal'], 30),
      j('s-j13', 's-tinto', 'Weekend baker', 110_000, 'shift', 'Sat–Sun · 4:00am–11:00am', 'Weekend / events', 'Morning bread and pandebono for the café.', ['Family meal'], 90),
    ],
    apps: [
      a('s-a1', 's-j1', 's-andrea', 'Interview', 18),
      a('s-a2', 's-j4', 's-julian', 'Viewed', 60),
      a('s-a3', 's-j3', 's-laura', 'Sent', 30),
      a('s-a4', 's-j9', 's-kevin', 'Interview', 40),
      a('s-a5', 's-j6', 's-sofia', 'Hired', 100),
      a('s-a6', 's-j8', 's-mateo', 'Sent', 20),
      a('s-a7', 's-j11', 's-valen', 'Viewed', 120),
      a('s-a8', 's-j5', 's-camilo', 'Sent', 70),
      a('s-a9', 's-j2', 's-kevin', 'Sent', 22),
    ],
    messages: [
      m('s-m1', 's-andrea', 's-fogon', 'Hi! I just applied to your Line cook vacancy. My profile and résumé are on Chefi.', 18),
      m('s-m2', 's-fogon', 's-andrea', 'Hi Andrea! Your grill experience looks great. Can you come for a trial shift Thursday at 9am?', 6, false),
      m('s-m3', 's-dani', 's-fogon', 'Hello! If you ever need a chef for events or menu changes, I’m available on weekends.', 4, false),
      m('s-m4', 's-kevin', 's-arepa', '¡Hola! Is the arepa cook role ok for someone coming from prep?', 30),
      m('s-m5', 's-arepa', 's-kevin', 'Totally. We train you on the griddle the first week. Can we call you tomorrow at 10?', 28),
      m('s-m6', 's-kevin', 's-arepa', 'Yes! My number is on my profile. Thank you 🙌', 27),
      m('s-m7', 's-tinto', 's-sofia', 'Welcome to the team, Sofía! ☕ First shift Monday at 6am. Uniform is on us.', 90),
      m('s-m8', 's-sofia', 's-tinto', '¡Gracias! See you Monday.', 89),
      m('s-m9', 's-mateo', 's-mar', 'Hi! I applied for the bartender shifts. I can do a test night any Friday.', 20),
      m('s-m10', 's-mar', 's-mateo', 'Love the energy. Come Friday at 6pm and bring your shaker 🍹', 9, false),
    ],
    connections: [
      c('s-c1', 's-andrea', 's-camilo'), c('s-c2', 's-andrea', 's-fogon'), c('s-c3', 's-julian', 's-dani'), c('s-c4', 's-laura', 's-valen'),
      c('s-c5', 's-laura', 's-dulce'), c('s-c6', 's-kevin', 's-arepa'), c('s-c7', 's-sofia', 's-tinto'), c('s-c8', 's-dani', 's-caoba'),
      c('s-c9', 's-camilo', 's-sofia'), c('s-c10', 's-mateo', 's-mar', false), c('s-c11', 's-dani', 's-fogon', false), c('s-c12', 's-valen', 's-andrea', false),
    ],
    posts: [
      post('s-p1', 's-mar', 'hiring', 'We need a ceviche cook who loves fresh fish 🐟 COP 2,000,000/month, Tue–Sun, family meal and tips. Young crew, good music at prep.', 2, '🐟', { 's-mateo': '🔥', 's-andrea': '🤤' }),
      post('s-p2', 's-julian', 'tip', 'Rest your steak about half the time you cooked it. Juicier every time 🥩 What’s your one rule on the grill?', 5, undefined, { 's-andrea': '🔥', 's-dani': '👨‍🍳', 's-kevin': '🔥', 's-brasa': '🔥' }),
      post('s-p3', 's-laura', 'dish', 'First time laminating croissant dough at school. 27 layers, zero tears (almost) 🥐', 9, '🥐', { 's-valen': '👨‍🍳', 's-dulce': '🤤', 's-sofia': '🤤' }),
      post('s-p4', 's-mateo', 'shift', 'Survived my first Saturday night behind the bar. 212 cocktails. Feet: gone. Heart: full 🍹', 14, '🍹', { 's-mar': '🔥', 's-camilo': '🔥' }),
      post('s-p5', 's-fogon', 'dish', 'Family meal today: sancocho for the whole crew 🍲 Nobody works hungry here.', 20, '🍲', { 's-andrea': '🤤', 's-camilo': '🤤', 's-tinto': '👨‍🍳' }),
      post('s-p6', 's-dani', 'tip', 'Juniors: label and date EVERYTHING. Your future self (and the health inspector) will thank you 🏷️', 26, undefined, { 's-julian': '👨‍🍳', 's-kevin': '🔥', 's-caoba': '👨‍🍳' }),
      post('s-p7', 's-nube', 'dish', 'New bowl on the menu: ajiaco ramen. Potato broth, guascas, chicken and capers. Would you try it? 🍜', 33, '🍜', { 's-valen': '🤤', 's-laura': '🤤' }),
      post('s-p8', 's-kevin', 'shift', 'Six months ago I only washed dishes. Today the chef let me run prep alone. Small wins 💪', 40, undefined, { 's-dani': '🔥', 's-arepa': '🔥', 's-andrea': '👨‍🍳' }),
      post('s-p9', 's-arepa', 'hiring', 'Late-night arepa crew wanted 🌙 Thu–Mon, COP 1,500,000/month, transport home included.', 52, '🌮', { 's-kevin': '🔥' }),
      post('s-p10', 's-sofia', 'shift', 'Got the barista job at Café Tinto & Pan ☕ I saw the pay and the hours before I applied. First shift Monday!', 88, '☕', { 's-tinto': '👨‍🍳', 's-camilo': '🔥', 's-laura': '🔥' }),
    ],
  }
}

/* ---------- Upgrade data saved by the first version (v1) without losing anyone's account ---------- */

export type StateV1 = Omit<State, 'v' | 'posts' | 'jobs'> & { v: 1; jobs: Omit<Job, 'perks'>[] }

export function migrate(old: StateV1, now = Date.now()): State {
  const fresh = seed(now)
  const freshUsers = new Set(fresh.users.map(u => u.id))
  const freshJobs = new Set(fresh.jobs.map(j => j.id))
  const users = [...fresh.users, ...old.users.filter(u => !u.sample && !freshUsers.has(u.id))]
  return {
    ...fresh,
    me: users.some(u => u.id === old.me) ? old.me : null,
    users,
    jobs: [...fresh.jobs, ...old.jobs.filter(j => !freshJobs.has(j.id)).map(j => ({ ...j, perks: [] }))],
    apps: [...fresh.apps, ...old.apps.filter(x => !fresh.apps.some(f => f.jobId === x.jobId && f.proId === x.proId))],
    messages: [...fresh.messages, ...old.messages],
    connections: [...fresh.connections, ...old.connections.filter(x => !connectionBetween(fresh, x.from, x.to))],
  }
}
