// Vokabellisten aus Dateien einlesen: Text (.txt), CSV (.csv/.tsv) und Excel (.xlsx).
// Pro Zeile ein Paar: zuerst Italienisch, dann Deutsch.

export type Pair = [string, string]

// Trennzeichen in der Reihenfolge, in der sie probiert werden
const SEPARATORS = ['\t', ';', ' = ', '=', ' – ', ' - ', ':', ',']

const HEADER_WORDS = /^(italienisch|italiano|italian|vokabel|wort)$/i

export function parseText(text: string): Pair[] {
  const pairs: Pair[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const sep = SEPARATORS.find((s) => line.includes(s))
    if (!sep) continue
    const idx = line.indexOf(sep)
    pairs.push([line.slice(0, idx), line.slice(idx + sep.length)])
  }
  return clean(pairs)
}

export function parseRows(rows: unknown[][]): Pair[] {
  return clean(
    rows
      .map((r) => r.filter((c) => c !== null && c !== undefined && String(c).trim() !== ''))
      .filter((r) => r.length >= 2)
      .map((r) => [String(r[0]), String(r[1])] as Pair),
  )
}

function clean(pairs: Pair[]): Pair[] {
  const out = pairs
    .map(([it, de]) => [unquote(it), unquote(de)] as Pair)
    .filter(([it, de]) => it && de)
  // Kopfzeile wie „Italienisch;Deutsch“ überspringen
  if (out.length && HEADER_WORDS.test(out[0][0])) out.shift()
  return out
}

function unquote(s: string) {
  return s.trim().replace(/^"(.*)"$/, '$1').trim()
}

export async function readFile(file: File): Promise<Pair[]> {
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import('read-excel-file/browser')
    return parseRows(await readSheet(file))
  }
  return parseText(await file.text())
}
