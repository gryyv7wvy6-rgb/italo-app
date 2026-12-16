import { useState } from 'react'
import { newVocab, type Vocab } from '../lib/vocab'

type Props = { vocab: Vocab[]; onChange: (list: Vocab[]) => void }

export function WordList({ vocab, onChange }: Props) {
  const [italian, setItalian] = useState('')
  const [german, setGerman] = useState('')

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

  return (
    <section>
      <form className="add" onSubmit={add}>
        <input placeholder="Italienisch" value={italian} onChange={(e) => setItalian(e.target.value)} />
        <input placeholder="Deutsch" value={german} onChange={(e) => setGerman(e.target.value)} />
        <button type="submit">Hinzufügen</button>
      </form>
      <p className="hint">📷 Vokabeln per Foto einlesen kommt im nächsten Schritt.</p>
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
