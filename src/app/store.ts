import { useSyncExternalStore } from 'react'
import {
  seed, migrate, uid, blankUser, openVacancies, toggleLike, TRIAL_VACANCIES,
  type State, type StateV1, type User, type Role, type Job, type AppStatus, type PostTag,
} from './logic'

// shortcut: everything lives in this browser (localStorage + IndexedDB), so accounts and messages
// are not shared between devices. Swap these functions for a backend (e.g. Supabase) before real launch.
const KEY = 'chefi:v1'

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as State | StateV1
      if (s?.v === 2 && Array.isArray(s.posts)) return s
      if (s?.v === 1 && Array.isArray(s.users)) return migrate(s)
    }
  } catch { /* storage blocked or corrupt: start from sample data */ }
  return seed()
}

let state = load()
let saveError = ''
const subs = new Set<() => void>()
const emit = () => subs.forEach(f => f())

function set(next: State) {
  state = next
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveError = '' } catch { saveError = 'Could not save in this browser. Changes last until you close the page.' }
  emit()
}

window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); emit() } }) // keep tabs in sync

export const useStore = () => useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => state)
export const getState = () => state
export const getSaveError = () => saveError
export const me = (s: State = state) => s.users.find(u => u.id === s.me) ?? null
export const userById = (id: string, s: State = state) => s.users.find(u => u.id === id)

/* ---------- Routing: plain #names so links survive any host ---------- */

const hashSub = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb) }
export const useHash = () => useSyncExternalStore(hashSub, () => decodeURIComponent(location.hash.slice(1)))
export const go = (h: string) => { location.hash = h }

/* ---------- Actions ---------- */

export function signUp(role: Role, name: string, city: string): User {
  const u = blankUser(role, name, city)
  set({ ...state, users: [...state.users, u], me: u.id })
  return u
}

export const signIn = (id: string | null) => set({ ...state, me: id })

export function updateUser(id: string, patch: Partial<User>) {
  set({ ...state, users: state.users.map(u => (u.id === id ? { ...u, ...patch } : u)) })
}

export function postJob(job: Omit<Job, 'id' | 'open' | 'createdAt'>): string | null {
  if (openVacancies(state, job.restaurantId) >= TRIAL_VACANCIES) return `Your free trial includes ${TRIAL_VACANCIES} open vacancies. Close one to post another.`
  set({ ...state, jobs: [{ ...job, id: uid(), open: true, createdAt: Date.now() }, ...state.jobs] })
  return null
}

export const setJobOpen = (id: string, open: boolean) => set({ ...state, jobs: state.jobs.map(j => (j.id === id ? { ...j, open } : j)) })

export function apply(jobId: string, proId: string) {
  const job = state.jobs.find(j => j.id === jobId)
  if (!job || state.apps.some(a => a.jobId === jobId && a.proId === proId)) return
  const text = `Hi! I just applied to your ${job.role} vacancy. My profile${userById(proId)?.resume ? ' and résumé are' : ' is'} on Chefi.`
  set({
    ...state,
    apps: [...state.apps, { id: uid(), jobId, proId, status: 'Sent', createdAt: Date.now() }],
    messages: [...state.messages, { id: uid(), from: proId, to: job.restaurantId, text, at: Date.now(), read: false }],
  })
}

export const setAppStatus = (id: string, status: AppStatus) => set({ ...state, apps: state.apps.map(a => (a.id === id ? { ...a, status } : a)) })

export function send(from: string, to: string, text: string) {
  const t = text.trim()
  if (!t) return
  set({ ...state, messages: [...state.messages, { id: uid(), from, to, text: t.slice(0, 2000), at: Date.now(), read: false }] })
}

export function sendMeet(from: string, to: string, when: string, place: string): string | null {
  const w = when.trim().slice(0, 60), pl = place.trim().slice(0, 80)
  if (!w || !pl) return 'Pick a day, a time and a place.'
  set({ ...state, messages: [...state.messages, { id: uid(), from, to, text: `Meet-up: ${w} · ${pl}`, at: Date.now(), read: false, meet: { when: w, place: pl } }] })
  return null
}

export function markRead(meId: string, other: string) {
  if (!state.messages.some(m => m.from === other && m.to === meId && !m.read)) return
  set({ ...state, messages: state.messages.map(m => (m.from === other && m.to === meId ? { ...m, read: true } : m)) })
}

export function connect(from: string, to: string) {
  if (state.connections.some(c => (c.from === from && c.to === to) || (c.from === to && c.to === from))) return
  set({ ...state, connections: [...state.connections, { id: uid(), from, to, accepted: false }] })
}
export const acceptConnection = (id: string) => set({ ...state, connections: state.connections.map(c => (c.id === id ? { ...c, accepted: true } : c)) })
export const removeConnection = (id: string) => set({ ...state, connections: state.connections.filter(c => c.id !== id) })

export async function addPost(author: string, text: string, tag: PostTag, photo?: File): Promise<string | null> {
  const t = text.trim()
  if (t.length < 2 && !photo) return 'Write something or add a photo.'
  const id = uid()
  if (photo) {
    const problem = await saveImage('post:' + id, photo)
    if (problem) return problem
  }
  set({ ...state, posts: [{ id, author, text: t.slice(0, 500), tag, photo: !!photo, at: Date.now(), reacts: {} }, ...state.posts] })
  return null
}
export const like = (postId: string, userId: string) =>
  set({ ...state, posts: state.posts.map(p => (p.id === postId ? toggleLike(p, userId) : p)) })

export function resetDemo() {
  set(seed())
  void idb().then(db => db.transaction('files', 'readwrite').objectStore('files').clear()).catch(() => {})
}

/* ---------- Résumé files in IndexedDB (localStorage is too small for PDFs) ---------- */

export const RESUME_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg']
export const RESUME_MAX = 5 * 1024 * 1024

function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open('chefi', 1)
    r.onupgradeneeded = () => r.result.createObjectStore('files')
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function putFile(key: string, file: File): Promise<string | null> {
  try {
    const db = await idb()
    await new Promise<void>((res, rej) => {
      const t = db.transaction('files', 'readwrite')
      t.objectStore('files').put(file, key)
      t.oncomplete = () => res()
      t.onerror = () => rej(t.error)
    })
    return null
  } catch {
    return 'This browser blocked file storage. Try another browser or turn off private mode.'
  }
}

export async function saveResume(userId: string, file: File): Promise<string | null> {
  if (!RESUME_TYPES.includes(file.type)) return 'Upload a PDF, Word document or photo (PNG/JPG).'
  if (file.size > RESUME_MAX) return 'That file is over 5 MB. Try exporting a smaller PDF.'
  const problem = await putFile('resume:' + userId, file)
  if (!problem) updateUser(userId, { resume: { name: file.name, size: file.size, type: file.type } })
  return problem
}

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
async function saveImage(key: string, file: File): Promise<string | null> {
  if (!IMAGE_TYPES.includes(file.type)) return 'Add a JPG, PNG or WebP photo.'
  if (file.size > RESUME_MAX) return 'That photo is over 5 MB. Try a smaller one.'
  return putFile(key, file)
}

export async function saveAvatar(userId: string, file: File): Promise<string | null> {
  const problem = await saveImage('avatar:' + userId, file)
  if (!problem) updateUser(userId, { avatar: Date.now() })
  return problem
}

export async function fileUrl(key: string): Promise<string | null> {
  try {
    const db = await idb()
    const blob = await new Promise<Blob | undefined>((res, rej) => {
      const r = db.transaction('files').objectStore('files').get(key)
      r.onsuccess = () => res(r.result as Blob | undefined)
      r.onerror = () => rej(r.error)
    })
    return blob ? URL.createObjectURL(blob) : null
  } catch { return null }
}

export async function removeResume(userId: string) {
  try {
    const db = await idb()
    db.transaction('files', 'readwrite').objectStore('files').delete('resume:' + userId)
  } catch { /* nothing stored */ }
  updateUser(userId, { resume: undefined })
}
