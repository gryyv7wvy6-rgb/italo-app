import { useRef, useState } from 'react'
import type { Vocab } from '../lib/vocab'
import { readFile } from '../lib/importList'
import { resultFor, type Direction, type Progress } from '../lib/users'

type Props = {
  vocab: Vocab[]
  progress: Progress
  direction: Direction
  onAdd: (pairs: [string, string][]) => Promise<number>
  onAddTop100: () => Promise<number>
  onRemove: (id: string) => void
}

export function WordList({ vocab, progress, direction, onAdd, onAddTop100, onRemove }: Props) {
  const [italian, setItalian] = useState('')
  const [german, setGerman] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function run(task: () => Promise<string>) {
    setBusy(true)
    try {
      setNotice(await task())
    } catch {
      setNotice('Das hat nicht geklappt. Bitte Internet prüfen und nochmal versuchen.')
    } finally {
      setBusy(false)
    }
  }

  function add(e: React.FormEvent) {
    e.preventDefault()
    if (!italian.trim() || !german.trim()) return
    run(async () => {
      const added = await onAdd([[italian, german]])
      setItalian('')
      setGerman('')
      return added ? `„${italian.trim()}“ hinzugefügt.` : `„${italian.trim()}“ ist schon in der Liste.`
    })
  }

  const summary = (added: number, total: number, source: string) =>
    total === 0
      ? `In ${source} wurden keine Vokabeln gefunden.`
      : `${added} Vokabeln aus ${source} hinzugefügt` + (total > added ? ` (${total - added} waren schon da).` : '.')

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    let pairs: [string, string][]
    try {
      pairs = await readFile(file)
    } catch {
      setNotice(`„${file.name}“ konnte nicht gelesen werden. Bitte eine Text-, CSV- oder Excel-Datei wählen.`)
      return
    }
    run(async () => summary(pairs.length ? await onAdd(pairs) : 0, pairs.length, `„${file.name}“`))
  }

  const remove = onRemove

  return (
    <section>
      <form className="add" onSubmit={add}>
        <input placeholder="Italienisch" value={italian} onChange={(e) => setItalian(e.target.value)} />
        <input placeholder="Deutsch" value={german} onChange={(e) => setGerman(e.target.value)} />
        <button type="submit" disabled={busy}>Hinzufügen</button>
      </form>

      <div className="imports">
        <button disabled={busy} onClick={() => fileInput.current?.click()}>📄 Liste hochladen</button>
        <button disabled={busy} onClick={() => run(async () => summary(await onAddTop100(), 100, 'den Top 100'))}>⭐ Top 100</button>
        <button disabled title="Kommt bald">📷 Foto (bald)</button>
        <input
          ref={fileInput}
          type="file"
          accept=".txt,.csv,.tsv,.xlsx,text/plain,text/csv"
          hidden
          onChange={onFile}
        />
      </div>
      <details className="hint">
        <summary>Wie muss die Liste aussehen?</summary>
        <p>
          Eine Vokabel pro Zeile, zuerst Italienisch, dann Deutsch, getrennt durch Semikolon, Tabulator,
          Gleichheitszeichen, Bindestrich, Doppelpunkt oder Komma. Zum Beispiel:
        </p>
        <pre>{'la casa; das Haus\nil gatto = die Katze\nmangiare - essen'}</pre>
        <p>Bei Excel-Dateien: Italienisch in Spalte A, Deutsch in Spalte B.</p>
      </details>
      {notice && <p className="notice">{notice}</p>}

      <p className="hint">{vocab.length} Vokabeln</p>
      {vocab.length === 0 ? (
        <p className="empty">Noch keine Vokabeln. Leg oben die erste an!</p>
      ) : (
        <ul className="list">
          {vocab.map((v) => {
            const r = resultFor(progress, direction, v.id)
            return (
            <li key={v.id}>
              <span className={`mark ${r?.last ?? ''}`} title={r ? `${r.right}× gewusst, ${r.wrong}× nicht gewusst` : 'Noch nicht gelernt'} />
              <span className="it">{v.italian}</span>
              <span className="de">{v.german}</span>
              <button className="del" aria-label="Löschen" onClick={() => remove(v.id)}>✕</button>
            </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
