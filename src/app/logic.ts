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
  phone: string // WhatsApp, digits only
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
  open: boolean
  createdAt: number
}

export type Application = { id: string; jobId: string; proId: string; status: AppStatus; createdAt: number }
export type Message = { id: string; from: string; to: string; text: string; at: number; read: boolean }
export type Connection = { id: string; from: string; to: string; accepted: boolean }

export type State = {
  v: 1
  me: string | null
  users: User[]
  jobs: Job[]
  apps: Application[]
  messages: Message[]
  connections: Connection[]
}

export const SKILLS = ['Grill', 'Pastry', 'Food safety', 'Knife skills', 'Sauces', 'Bakery', 'Barista', 'Mixology', 'Wine service', 'Customer service', 'Prep', 'Dishwashing']
export const CONTRACTS: Contract[] = ['Full-time', 'Part-time', 'Weekend / events']
export const TRIAL_VACANCIES = 2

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
        { label: 'Add WhatsApp number', done: u.phone.length >= 7 },
      ]
    : [
        { label: 'Add restaurant type', done: !!u.kind },
        { label: 'Describe your kitchen', done: u.about.trim().length >= 20 },
        { label: 'Add WhatsApp number', done: u.phone.length >= 7 },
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
      return !q || [j.role, j.duties, j.schedule, r.name, r.city].join(' ').toLowerCase().includes(q)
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

export const waLink = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '')}`

/* ---------- Sample data, clearly marked as sample in the UI ---------- */

const day = 86_400_000
export function seed(now = Date.now()): State {
  const r = (id: string, name: string, city: string, kind: string, rating: number, about: string): User => ({
    ...blankUser('restaurant', name, city), id, kind, rating, about, sample: true, createdAt: now - 30 * day,
  })
  const p = (id: string, name: string, city: string, headline: string, years: number, skills: string[], availability: Contract[], about: string, experience: Experience[]): User => ({
    ...blankUser('pro', name, city), id, headline, years, skills, availability, about, experience, sample: true, createdAt: now - 20 * day,
  })
  const j = (id: string, restaurantId: string, role: string, pay: number, payUnit: Job['payUnit'], schedule: string, contract: Contract, duties: string, ago: number): Job => ({
    id, restaurantId, role, pay, payUnit, schedule, contract, duties, open: true, createdAt: now - ago * day,
  })
  return {
    v: 1,
    me: null,
    users: [
      r('s-fogon', 'Fogón Central', 'Cali', 'Colombian restaurant', 4.6, 'Busy lunch kitchen near the center. Stable team, clear stations, family meal every shift.'),
      r('s-dulce', 'Dulce Masa Pastelería', 'Medellín', 'Bakery and pastry', 4.8, 'Pastry shop that caters weddings and events on weekends.'),
      r('s-brasa', 'La Brasa Andina', 'Bogotá', 'Grill restaurant', 4.1, 'Charcoal grill house with an open kitchen and a 70-seat dining room.'),
      r('s-tinto', 'Café Tinto & Pan', 'Cali', 'Café', 4.4, 'Neighborhood café: coffee, bread and breakfast from 6am.'),
      p('s-andrea', 'Andrea M.', 'Cali', 'Line cook', 4, ['Grill', 'Food safety', 'Knife skills', 'Prep'], ['Full-time'], 'Fast and tidy on the line. Looking for a kitchen with fixed shifts.', [{ place: 'Hotel restaurant', role: 'Line cook', years: 3 }, { place: 'Food truck', role: 'Cook', years: 1 }]),
      p('s-julian', 'Julián R.', 'Bogotá', 'Sous chef', 7, ['Sauces', 'Grill', 'Food safety', 'Knife skills'], ['Full-time'], 'Ran the pass for a 120-cover dinner service. I train new cooks.', [{ place: 'Fine dining', role: 'Sous chef', years: 4 }, { place: 'Steakhouse', role: 'Grill cook', years: 3 }]),
      p('s-laura', 'Laura S.', 'Medellín', 'Culinary student', 0, ['Pastry', 'Bakery', 'Food safety'], ['Part-time', 'Weekend / events'], 'Final-year culinary student. Available weekends and for events.', []),
      p('s-camilo', 'Camilo T.', 'Cali', 'Waiter', 3, ['Customer service', 'Wine service', 'Barista'], ['Full-time', 'Part-time'], 'Friendly, bilingual service. Comfortable with busy nights.', [{ place: 'Bistro', role: 'Waiter', years: 3 }]),
    ],
    jobs: [
      j('s-j1', 's-fogon', 'Line cook', 1_800_000, 'month', 'Mon–Fri · 7:00am–3:00pm', 'Full-time', 'Grill and prep station for lunch service. Opening checklist and station cleaning.', 1),
      j('s-j2', 's-fogon', 'Kitchen assistant', 1_800_000, 'month', 'Tue–Sat · 2:00pm–10:00pm', 'Full-time', 'Prep, dishwashing and stock rotation for dinner service.', 3),
      j('s-j3', 's-dulce', 'Pastry assistant', 120_000, 'shift', 'Sat–Sun · events', 'Weekend / events', 'Help finish cakes and desserts for weddings and events.', 2),
      j('s-j4', 's-brasa', 'Grill cook', 2_200_000, 'month', 'Wed–Sun · 12:00pm–10:00pm', 'Full-time', 'Charcoal grill: steaks, chorizo and arepas. Two days off in a row.', 4),
      j('s-j5', 's-brasa', 'Waiter', 1_000_000, 'month', 'Fri–Sun · 5:00pm–11:00pm', 'Part-time', 'Dinner service for 70 seats. Tips shared equally.', 6),
      j('s-j6', 's-tinto', 'Barista', 1_800_000, 'month', 'Mon–Sat · 6:00am–2:00pm', 'Full-time', 'Espresso bar and breakfast counter. We train on our coffee.', 5),
    ],
    apps: [],
    messages: [],
    connections: [{ id: 's-c1', from: 's-andrea', to: 's-camilo', accepted: true }],
  }
}
