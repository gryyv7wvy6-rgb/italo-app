import { useMemo, useState } from 'react'
import { dueVocab, review, type Vocab } from '../lib/vocab'

type Props = { vocab: Vocab[]; onChange: (list: Vocab[]) => void }

export function Flashcards({ vocab, onChange }: Props) {
  // Die Liste der fälligen Karten wird beim Öffnen einmal festgelegt
  const [queue, setQueue] = useState(() => dueVocab(vocab).map((v) => v.id))
  const [flipped, setFlipped] = useState(false)
  const current = useMemo(() => vocab.find((v) => v.id === queue[0]), [vocab, queue])

  if (!current) {
    return (
      <section className="done">
        <p>🎉 Alles gelernt für heute!</p>
        <p className="hint">{vocab.length} Vokabeln insgesamt</p>
      </section>
    )
  }

  function answer(known: boolean) {
    onChange(vocab.map((v) => (v.id === current!.id ? review(v, known) : v)))
    setFlipped(false)
    // Nicht gewusste Karten kommen am Ende der Runde nochmal dran
    setQueue((q) => (known ? q.slice(1) : [...q.slice(1), q[0]]))
  }

  return (
    <section>
      <p className="hint">Noch {queue.length} Karten</p>
      <button className="card" onClick={() => setFlipped(!flipped)}>
        <span className="big">{current.italian}</span>
        {flipped ? <span className="answer">{current.german}</span> : <span className="hint">Tippen zum Umdrehen</span>}
      </button>
      {flipped && (
        <div className="row">
          <button className="no" onClick={() => answer(false)}>Nicht gewusst</button>
          <button className="yes" onClick={() => answer(true)}>Gewusst</button>
        </div>
      )}
    </section>
  )
}
