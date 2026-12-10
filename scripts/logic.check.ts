// Self-check for the app's pure logic. Run: npm run check
import assert from 'node:assert/strict'
import {
  seed, migrate, filterJobs, filterTalent, threads, strength, blankUser, openVacancies, connectionCount, connectionBetween,
  toggleLike, badges, level, canSeePhone, normalizePhone, phoneLabel, TRIAL_VACANCIES, type StateV1,
} from '../src/app/logic.ts'

const s = seed(1_000_000_000_000)
const all = { q: '', contract: '' as const, minPay: 0, minRating: 0 }

// Sample world is internally consistent: every reference points at something real.
const ids = new Set(s.users.map(u => u.id))
assert.equal(ids.size, s.users.length)
assert.ok(s.jobs.every(j => s.users.find(u => u.id === j.restaurantId)?.role === 'restaurant'))
assert.ok(s.apps.every(a => s.jobs.some(j => j.id === a.jobId) && s.users.find(u => u.id === a.proId)?.role === 'pro'))
assert.ok(s.messages.every(m => ids.has(m.from) && ids.has(m.to)))
assert.ok(s.connections.every(c => ids.has(c.from) && ids.has(c.to)))
assert.ok(s.posts.every(p => ids.has(p.author) && Object.keys(p.reacts).every(id => ids.has(id))))
assert.ok(s.users.filter(u => u.role === 'restaurant').every(r => openVacancies(s, r.id) <= TRIAL_VACANCIES))
assert.ok(s.users.every(u => u.sample && /^57300555\d{4}$/.test(u.phone)), 'sample phones are the fictional 555 range')
assert.ok(s.jobs.every(j => j.pay > 0 && j.schedule && j.duties), 'Transparency Standard on every sample job')

// Job search
assert.equal(filterJobs(s, all).length, 13)
assert.deepEqual(filterJobs(s, { ...all, contract: 'Weekend / events' }).map(j => j.id).sort(), ['s-j13', 's-j3', 's-j8'])
assert.ok(filterJobs(s, { ...all, minPay: 2_000_000 }).every(j => j.pay >= 2_000_000 && j.payUnit === 'month'))
assert.ok(filterJobs(s, { ...all, minRating: 4.5 }).every(j => ['s-fogon', 's-dulce', 's-mar', 's-caoba'].includes(j.restaurantId)))
assert.equal(filterJobs(s, { ...all, q: 'transport' }).length, 3, 'search includes perks')
assert.equal(filterJobs({ ...s, jobs: s.jobs.map(j => ({ ...j, open: false })) }, all).length, 0)

// Talent search
assert.deepEqual(filterTalent(s, { q: '', skill: 'Mixology', contract: '' }).map(u => u.id), ['s-mateo'])
assert.equal(filterTalent(s, { q: 'sous', skill: '', contract: '' })[0].id, 's-julian')

// Threads
const t = threads([
  { id: '1', from: 'a', to: 'b', text: 'hi', at: 1, read: true },
  { id: '2', from: 'b', to: 'a', text: 'yo', at: 3, read: false },
  { id: '3', from: 'c', to: 'a', text: 'hey', at: 2, read: false },
  { id: '4', from: 'x', to: 'y', text: 'not mine', at: 9, read: false },
], 'a')
assert.deepEqual(t.map(x => [x.other, x.last.text, x.unread]), [['b', 'yo', 1], ['c', 'hey', 1]])
assert.equal(threads(s.messages, 's-fogon').reduce((n, x) => n + x.unread, 0), 1, 'Fogón tour starts with one unread')

// Profile strength
const fresh = blankUser('pro', ' Ana ', 'Cali')
assert.equal(fresh.name, 'Ana')
assert.equal(strength(fresh), 0)
assert.equal(strength({ ...fresh, headline: 'Cook', skills: ['a', 'b', 'c'], about: 'x'.repeat(20), experience: [{ place: 'p', role: 'r', years: 1 }], resume: { name: 'cv.pdf', size: 1, type: 'application/pdf' }, phone: '3001234567' }), 100)
assert.equal(openVacancies(s, 's-fogon'), 2)
assert.equal(connectionCount(s, 's-andrea'), 2)

// Likes: tap to like, tap again to remove, any older reaction counts as a like
const p0 = s.posts[0]
const p1 = toggleLike(p0, 'me')
assert.ok(p1.reacts.me)
assert.equal(toggleLike(p1, 'me').reacts.me, undefined)
assert.equal(p0.reacts.me, undefined, 'original post untouched')
assert.equal(toggleLike(p0, 's-andrea').reacts['s-andrea'], undefined, 'an older 🤤 reaction is removed by one tap')

// Badges and level
const andrea = s.users.find(u => u.id === 's-andrea')!
assert.equal(badges(s, fresh).filter(b => b.earned).length, 0)
assert.equal(level(s, fresh).name, 'Commis')
assert.ok(badges(s, andrea).find(b => b.label === 'First move')!.earned)
const sofia = s.users.find(u => u.id === 's-sofia')!
assert.ok(badges(s, sofia).find(b => b.label === 'Hired')!.earned)
assert.ok(badges(s, s.users.find(u => u.id === 's-tinto')!).find(b => b.label === 'First hire')!.earned)

// Phone privacy: restaurants public; cooks only to self, connections and restaurants they applied to
assert.ok(canSeePhone(s, 's-andrea', s.users.find(u => u.id === 's-brasa')!))
assert.ok(canSeePhone(s, 's-camilo', andrea), 'connection')
assert.ok(canSeePhone(s, 's-fogon', andrea), 'applied to Fogón')
assert.ok(!canSeePhone(s, 's-brasa', andrea), 'stranger restaurant')
assert.ok(!canSeePhone(s, 's-julian', andrea), 'stranger cook')
assert.ok(!canSeePhone(s, 's-andrea', s.users.find(u => u.id === 's-valen')!), 'pending request is not enough')

// Phone numbers
assert.equal(normalizePhone('300 123 4567'), '573001234567')
assert.equal(normalizePhone('+57 (300) 123-4567'), '573001234567')
assert.equal(normalizePhone(''), '')
assert.equal(normalizePhone('12'), null)
assert.equal(phoneLabel('573001234567'), '+57 300 123 4567')
assert.equal(phoneLabel('14155550100'), '+14155550100')

// v1 data upgrades without losing the person's own account or activity
const v1: StateV1 = {
  v: 1, me: 'mine',
  users: [...s.users.slice(0, 2).map(({ ...u }) => u), { ...blankUser('pro', 'Mine', 'Cali'), id: 'mine' }],
  jobs: [{ id: 'old-j', restaurantId: 's-fogon', role: 'Cook', pay: 1, payUnit: 'month', schedule: 'x', contract: 'Full-time', duties: 'x', open: true, createdAt: 1 }],
  apps: [{ id: 'old-a', jobId: 's-j1', proId: 'mine', status: 'Sent', createdAt: 1 }, { id: 'dup', jobId: 's-j1', proId: 's-andrea', status: 'Sent', createdAt: 1 }],
  messages: [{ id: 'old-m', from: 'mine', to: 's-fogon', text: 'hola', at: 1, read: true }],
  connections: [{ id: 'old-c', from: 'mine', to: 's-camilo', accepted: true }, { id: 'dup-c', from: 's-camilo', to: 's-andrea', accepted: true }],
}
const up = migrate(v1, 1_000_000_000_000)
assert.equal(up.v, 2)
assert.equal(up.me, 'mine')
assert.ok(up.users.some(u => u.id === 'mine'))
assert.equal(up.users.length, s.users.length + 1)
assert.deepEqual(up.jobs.find(j => j.id === 'old-j')?.perks, [])
assert.ok(up.apps.some(a => a.id === 'old-a') && !up.apps.some(a => a.id === 'dup'))
assert.ok(up.messages.some(m => m.id === 'old-m'))
assert.ok(connectionBetween(up, 'mine', 's-camilo') && !up.connections.some(c => c.id === 'dup-c'))
assert.equal(migrate({ ...v1, me: 'gone' }).me, null)

console.log('logic checks passed')
