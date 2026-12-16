import { useMemo, useState } from 'react'
import type { Vocab } from '../lib/vocab'
import { genderOf } from '../lib/gender'
import { PERSONS, verbFor } from '../lib/verbs'
import { resultFor, type Direction, type Mode, type Progress } from '../lib/users'

type Props = {
  vocab: Vocab[]
  progress: Progress
  direction: Direction
  mode: Mode
  onModeChange: (m: Mode) => void
  onResult: (vocabId: string, known: boolean) => void
}

function shuffle<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

export function Flashcards({ vocab, progress, direction, mode, onModeChange, onResult }: Props) {
  const wrongIds = vocab.filter((v) => resultFor(progress, direction, v.id)?.last === 'wrong').map((v) => v.id)
  // Die Reihenfolge wird beim Start einer Runde einmal zufällig festgelegt
  const [queue, setQueue] = useState(() => shuffle(mode === 'wrong' ? wrongIds : vocab.map((v) => v.id)))
  const [flipped, setFlipped] = useState(false)
  const [stats, setStats] = useState({ right: 0, wrong: 0 })
  const current = useMemo(() => vocab.find((v) => v.id === queue[0]), [vocab, queue])

  const front = current && (direction === 'it-de' ? current.italian : current.german)
  const gender = current && genderOf(current.italian)
  const back = current && (direction === 'it-de' ? current.german : current.italian) + (gender ? ` (${gender})` : '')
  const verb = current && verbFor(current.italian, current.german)

  function answer(known: boolean) {
    onResult(current!.id, known)
    setStats((s) => (known ? { ...s, right: s.right + 1 } : { ...s, wrong: s.wrong + 1 }))
    setFlipped(false)
    // Nicht gewusste Karten kommen am Ende der Runde nochmal dran
    setQueue((q) => (known ? q.slice(1) : [...q.slice(1), q[0]]))
  }

  // Zähler: alle bisher gelernten Karten dieses Benutzers (beide Richtungen zusammen)
  const results = Object.values(progress)
  const total = results.reduce((n, r) => n + r.right + r.wrong, 0)
  const totalRight = results.reduce((n, r) => n + r.right, 0)

  return (
    <section>
      <div className="counter">
        <span className="count">{total.toLocaleString('de-DE')}</span>
        <span>
          Vokabeln gelernt
          <br />
          <span className="hint">davon {totalRight.toLocaleString('de-DE')} gewusst</span>
        </span>
      </div>
      <div className="modes">
        <button className={mode === 'all' ? 'active' : ''} onClick={() => onModeChange('all')}>
          🔀 Alle zufällig
        </button>
        <button className={mode === 'wrong' ? 'active' : ''} onClick={() => onModeChange('wrong')}>
          ❌ Nicht gewusste ({wrongIds.length})
        </button>
      </div>

      {!current ? (
        <div className="done">
          {mode === 'wrong' && stats.right + stats.wrong === 0 ? (
            <p>👍 Keine nicht gewussten Vokabeln in dieser Richtung.</p>
          ) : (
            <>
              <p>🎉 Runde geschafft!</p>
              <p className="hint">
                {stats.right} gewusst · {stats.wrong} nicht gewusst
              </p>
            </>
          )}
        </div>
      ) : (
        <>
          <p className="hint">
            Noch {queue.length} Karten · ✅ {stats.right} · ❌ {stats.wrong}
          </p>
          <button className="card" onClick={() => setFlipped(!flipped)}>
            <span className="big">{front}</span>
            {flipped ? <span className="answer">{back}</span> : <span className="hint">Tippen zum Umdrehen</span>}
          </button>
          {flipped && (
            <div className="row">
              <button className="no" onClick={() => answer(false)}>Nicht gewusst</button>
              <button className="yes" onClick={() => answer(true)}>Gewusst</button>
            </div>
          )}
          {flipped && verb && (
            <div className="conj" key={current.id}>
              <p className="hint">
                Zeitformen von <b>{verb.inf}</b>
                {verb.generated && ' (nach der -are-Regel gebildet)'}
              </p>
              {verb.tenses.map((t) => (
                <details key={t.name}>
                  <summary>
                    {t.name} <span className="hint">{t.de}</span>
                  </summary>
                  <div className="forms">
                    {t.forms.map((f, i) => (
                      <div key={i} className="form">
                        <span className="person">{PERSONS[i]}</span>
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
