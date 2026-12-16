import { useRef, useState } from 'react'
import { addPairs, newVocab, type Vocab } from '../lib/vocab'
import { readFile } from '../lib/importList'
import { TOP100 } from '../lib/top100'

type Props = { vocab: Vocab[]; onChange: (list: Vocab[]) => void }

export function WordList({ vocab, onChange }: Props) {
  const [italian, setItalian] = useState('')
  const [german, setGerman] = useState('')
  const [notice, setNotice] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  function add(e: React.FormEvent) {
    e.preventDefault()
    if (!italian.trim() || !german.trim()) return
    onChange([newVocab(italian, german), ...vocab])
    setItalian('')
    setGerman('')
  }

  function remove(id: string) {
    onChange(vocab.filter((v) => v.id !== id))
  }

  function importPairs(pairs: [string, string][], source: string) {
    const { list, added } = addPairs(vocab, pairs)
    onChange(list)
    const skipped = pairs.length - added
    setNotice(
      pairs.length === 0
        ? `In ${source} wurden keine Vokabeln gefunden.`
        : `${added} Vokabeln aus ${source} hinzugefügt` + (skipped ? ` (${skipped} waren schon da).` : '.'),
    )
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      importPairs(await readFile(file), `„${file.name}“`)
    } catch {
      setNotice(`„${file.name}“ konnte nicht gelesen werden. Bitte eine Text-, CSV- oder Excel-Datei wählen.`)
    }
  }

  return (
    <section>
      <form className="add" onSubmit={add}>
        <input placeholder="Italienisch" value={italian} onChange={(e) => setItalian(e.target.value)} />
        <input placeholder="Deutsch" value={german} onChange={(e) => setGerman(e.target.value)} />
        <button type="submit">Hinzufügen</button>
      </form>

      <div className="imports">
        <button onClick={() => fileInput.current?.click()}>📄 Liste hochladen</button>
        <button onClick={() => importPairs(TOP100, 'den Top 100')}>⭐ Top 100</button>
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
          {vocab.map((v) => (
            <li key={v.id}>
              <span className="it">{v.italian}</span>
              <span className="de">{v.german}</span>
              <button className="del" aria-label="Löschen" onClick={() => remove(v.id)}>✕</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
