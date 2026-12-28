// Verbindung zum Italo-Server (Vokabeln, Benutzer und Lernergebnisse liegen dort)
import type { Vocab } from './vocab'
import type { Direction, Progress, User } from './users'

// Adresse des Servers. Normalerweise derselbe Ort wie die App; für nidodeigufi.com/italiano
// wird beim Bauen VITE_API_BASE auf die Adresse des Node-Servers gesetzt.
const API_BASE: string = import.meta.env.VITE_API_BASE ?? './api/'

const PIN_KEY = 'italo.pin'
export const getPin = () => localStorage.getItem(PIN_KEY)
export const setPin = (pin: string) => localStorage.setItem(PIN_KEY, pin)
export const forgetPin = () => localStorage.removeItem(PIN_KEY)

// Wird aufgerufen, wenn der Server die PIN ablehnt (dann erscheint wieder die PIN-Abfrage)
let onLocked = () => {}
export const setLockedHandler = (fn: () => void) => (onLocked = fn)

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  if (body) headers['Content-Type'] = 'application/json'
  const pin = getPin()
  if (pin) headers['X-App-Pin'] = pin
  const res = await fetch(`${API_BASE}${url}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  if (!res.ok) {
    const msg = ((await res.json().catch(() => ({}))) as { error?: string }).error ?? `Fehler ${res.status}`
    if (res.status === 401 && !url.startsWith('pin/')) {
      forgetPin()
      onLocked()
    }
    throw new ApiError(res.status, msg)
  }
  return res.json() as Promise<T>
}

export type Count = { count: number; right: number }
export type Stats = { week: Count; month: Count; year: Count; total: Count }

// Beginn der aktuellen Woche (Montag), des Monats und des Jahres in der Zeitzone des Handys
function periodStarts() {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const week = new Date(today)
  week.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  return {
    week: week.getTime(),
    month: new Date(now.getFullYear(), now.getMonth(), 1).getTime(),
    year: new Date(now.getFullYear(), 0, 1).getTime(),
  }
}

export const api = {
  pinStatus: () => call<{ set: boolean }>('GET', 'pin/status'),
  pinSetup: (pin: string) => call<{ ok: true }>('POST', 'pin/setup', { pin }),
  pinCheck: (pin: string) => call<{ ok: true }>('POST', 'pin/check', { pin }),
  data: () => call<{ vocab: Vocab[]; users: User[] }>('GET', 'data'),
  addVocab: (pairs: [string, string][]) => call<{ added: number }>('POST', 'vocab', { pairs }),
  addTop100: () => call<{ added: number; total: number }>('POST', 'vocab/top100'),
  deleteVocab: (id: string) => call('DELETE', `vocab/${encodeURIComponent(id)}`),
  addUser: (name: string) => call<User>('POST', 'users', { name }),
  progress: (userId: string) => call<Progress>('GET', `progress/${encodeURIComponent(userId)}`),
  stats: (userId: string) => {
    const p = periodStarts()
    return call<Stats>('GET', `stats/${encodeURIComponent(userId)}?week=${p.week}&month=${p.month}&year=${p.year}`)
  },
  record: (userId: string, direction: Direction, vocabId: string, known: boolean) =>
    call('POST', `progress/${encodeURIComponent(userId)}`, { direction, vocabId, known }),
}
