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

// Gibt null zurück, wenn die App zum ersten Mal geöffnet wird
export function loadVocab(): Vocab[] | null {
  const raw = localStorage.getItem(KEY)
  if (raw === null) return null
  try {
    return JSON.parse(raw) as Vocab[]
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

// Fügt neue Paare hinzu; Wörter, die schon in der Liste stehen, werden übersprungen
export function addPairs(list: Vocab[], pairs: [string, string][]): { list: Vocab[]; added: number } {
  const known = new Set(list.map((v) => v.italian.toLowerCase()))
  const fresh: Vocab[] = []
  for (const [it, de] of pairs) {
    const k = it.trim().toLowerCase()
    if (!k || known.has(k)) continue
    known.add(k)
    fresh.push(newVocab(it, de))
  }
  return { list: [...list, ...fresh], added: fresh.length }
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
