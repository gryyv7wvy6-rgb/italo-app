// Speicherung der Vokabeln direkt im Browser (localStorage).
// Kein Server nötig; die Daten bleiben auf dem Gerät.

export type Vocab = {
  id: string
  italian: string
  german: string
  createdAt: number
  // Felder für die Lernkartei (Leitner-System, Fach 0–5)
  box: number
  dueAt: number
}

const KEY = 'italo.vocab.v1'

export function loadVocab(): Vocab[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Vocab[]
  } catch {
    return []
  }
}

export function saveVocab(list: Vocab[]) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function newVocab(italian: string, german: string): Vocab {
  const now = Date.now()
  return { id: crypto.randomUUID(), italian: italian.trim(), german: german.trim(), createdAt: now, box: 0, dueAt: now }
}

// Wartezeit pro Fach in Tagen: Fach 0 sofort, dann 1, 2, 4, 8, 16 Tage
const INTERVAL_DAYS = [0, 1, 2, 4, 8, 16]
const DAY = 24 * 60 * 60 * 1000

export function review(v: Vocab, known: boolean): Vocab {
  const box = known ? Math.min(v.box + 1, INTERVAL_DAYS.length - 1) : 0
  return { ...v, box, dueAt: Date.now() + INTERVAL_DAYS[box] * DAY }
}

export function dueVocab(list: Vocab[]): Vocab[] {
  const now = Date.now()
  return list.filter((v) => v.dueAt <= now)
}
