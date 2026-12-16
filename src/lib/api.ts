// Verbindung zum Italo-Server (Vokabeln, Benutzer und Lernergebnisse liegen dort)
import type { Vocab } from './vocab'
import type { Direction, Progress, User } from './users'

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
  const res = await fetch(`./api/${url}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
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
  record: (userId: string, direction: Direction, vocabId: string, known: boolean) =>
    call('POST', `progress/${encodeURIComponent(userId)}`, { direction, vocabId, known }),
}
