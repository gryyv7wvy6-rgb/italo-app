// Benutzer und ihre persönlichen Lernergebnisse

export type User = { id: string; name: string }

export type Direction = 'it-de' | 'de-it'
export type Mode = 'all' | 'wrong'

// Ergebnis einer Vokabel in einer Lernrichtung
export type Result = { right: number; wrong: number; last: 'right' | 'wrong'; at: number }
// Schlüssel: `${richtung}:${vokabelId}`
export type Progress = Record<string, Result>

export type Settings = { userId: string; direction: Direction; mode: Mode }

const SETTINGS = 'italo.settings.v1'

// Diese Einstellungen gelten nur für dieses Gerät
export function loadSettings(): Partial<Settings> {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS) ?? '{}') as Partial<Settings>
  } catch {
    return {}
  }
}
export const saveSettings = (s: Settings) => localStorage.setItem(SETTINGS, JSON.stringify(s))

export const resultFor = (p: Progress, dir: Direction, vocabId: string): Result | undefined => p[`${dir}:${vocabId}`]

export function record(p: Progress, dir: Direction, vocabId: string, known: boolean): Progress {
  const key = `${dir}:${vocabId}`
  const old = p[key] ?? { right: 0, wrong: 0, last: 'right', at: 0 }
  return {
    ...p,
    [key]: {
      right: old.right + (known ? 1 : 0),
      wrong: old.wrong + (known ? 0 : 1),
      last: known ? 'right' : 'wrong',
      at: Date.now(),
    },
  }
}

// Wie „schlecht“ eine Vokabel sitzt: viele Fehler und wenige Treffer ergeben ein hohes Gewicht.
// Wurde sie zuletzt nicht gewusst, zählt das doppelt.
export function weakness(r: Result | undefined): number {
  if (!r || r.wrong === 0) return 0
  return (r.wrong / (r.right + 1)) * (r.last === 'wrong' ? 2 : 1)
}
