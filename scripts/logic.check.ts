// Self-check for the app's pure logic. Run: npm run check
import assert from 'node:assert/strict'
import { seed, filterJobs, filterTalent, threads, strength, blankUser, openVacancies, connectionCount } from '../src/app/logic.ts'

const s = seed(1_000_000_000_000)
const all = { q: '', contract: '' as const, minPay: 0, minRating: 0 }

assert.equal(filterJobs(s, all).length, 6)
assert.deepEqual(filterJobs(s, { ...all, contract: 'Weekend / events' }).map(j => j.role), ['Pastry assistant'])
assert.ok(filterJobs(s, { ...all, minPay: 2_000_000 }).every(j => j.pay >= 2_000_000 && j.payUnit === 'month'))
assert.ok(filterJobs(s, { ...all, minRating: 4.5 }).every(j => ['s-fogon', 's-dulce'].includes(j.restaurantId)))
assert.equal(filterJobs(s, { ...all, q: 'medellín' }).length, 1)
assert.equal(filterJobs({ ...s, jobs: s.jobs.map(j => ({ ...j, open: false })) }, all).length, 0)

assert.deepEqual(filterTalent(s, { q: '', skill: 'Pastry', contract: '' }).map(u => u.id), ['s-laura'])
assert.equal(filterTalent(s, { q: 'sous', skill: '', contract: '' })[0].id, 's-julian')

const t = threads([
  { id: '1', from: 'a', to: 'b', text: 'hi', at: 1, read: true },
  { id: '2', from: 'b', to: 'a', text: 'yo', at: 3, read: false },
  { id: '3', from: 'c', to: 'a', text: 'hey', at: 2, read: false },
  { id: '4', from: 'x', to: 'y', text: 'not mine', at: 9, read: false },
], 'a')
assert.deepEqual(t.map(x => [x.other, x.last.text, x.unread]), [['b', 'yo', 1], ['c', 'hey', 1]])

const fresh = blankUser('pro', ' Ana ', 'Cali')
assert.equal(fresh.name, 'Ana')
assert.equal(strength(fresh), 0)
assert.equal(strength({ ...fresh, headline: 'Cook', skills: ['a', 'b', 'c'], about: 'x'.repeat(20), experience: [{ place: 'p', role: 'r', years: 1 }], resume: { name: 'cv.pdf', size: 1, type: 'application/pdf' }, phone: '3001234567' }), 100)

assert.equal(openVacancies(s, 's-fogon'), 2)
assert.equal(connectionCount(s, 's-camilo'), 1)
console.log('logic checks passed')
