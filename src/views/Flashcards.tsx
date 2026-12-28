import { useMemo, useState } from 'react'
import type { Vocab } from '../lib/vocab'
import type { Stats } from '../lib/api'
import { genderOf } from '../lib/gender'
import { PERSONS, verbFor } from '../lib/verbs'
import { resultFor, weakness, type Direction, type Mode, type Progress } from '../lib/users'

type Props = {
  vocab: Vocab[]
  progress: Progress
  counts: Stats | null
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

// Zufällige Reihenfolge, bei der Karten mit hohem Gewicht eher vorne landen
// (gewichtetes Ziehen ohne Zurücklegen nach Efraimidis/Spirakis)
function weightedShuffle(ids: string[], weight: (id: string) => number): string[] {
  return ids
    .map((id) => ({ id, key: Math.pow(Math.random(), 1 / Math.max(weight(id), 0.01)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.id)
}

export function Flashcards({ vocab, progress, counts, direction, mode, onModeChange, onResult }: Props) {
  // Jede Vokabel, die mindestens einmal nicht gewusst wurde, bleibt in dieser Liste
  const wrongIds = vocab.filter((v) => (resultFor(progress, direction, v.id)?.wrong ?? 0) > 0).map((v) => v.id)
  // Die Reihenfolge wird beim Start einer Runde einmal zufällig festgelegt.
  // Bei „Nicht gewusste“ kommen die schlechtesten Vokabeln eher zuerst.
  const [queue, setQueue] = useState(() =>
    mode === 'wrong'
      ? weightedShuffle(wrongIds, (id) => weakness(resultFor(progress, direction, id)))
      : shuffle(vocab.map((v) => v.id)),
  )
  const [flipped, setFlipped] = useState(false)
  const [stats, setStats] = useState({ right: 0, wrong: 0 })
  const current = useMemo(() => vocab.find((v) => v.id === queue[0]), [vocab, queue])

  // Das Geschlecht steht immer hinter dem italienischen Wort, egal in welcher Richtung
  const gender = current && genderOf(current.italian)
  const italian = current && current.italian + (gender ? ` (${gender})` : '')
  const front = current && (direction === 'it-de' ? italian : current.german)
  const back = current && (direction === 'it-de' ? current.german : italian)
  const verb = current && verbFor(current.italian, current.german)
  const misses = current ? (resultFor(progress, direction, current.id)?.wrong ?? 0) : 0

  function answer(known: boolean) {
    onResult(current!.id, known)
    setStats((s) => (known ? { ...s, right: s.right + 1 } : { ...s, wrong: s.wrong + 1 }))
    setFlipped(false)
    // Nicht gewusste Karten kommen am Ende der Runde nochmal dran
    setQueue((q) => (known ? q.slice(1) : [...q.slice(1), q[0]]))
  }

  return (
    <section>
      {counts && (
        <div className="counter">
          {([
            ['Woche', counts.week],
            ['Monat', counts.month],
            ['Jahr', counts.year],
            ['Gesamt', counts.total],
          ] as const).map(([label, c]) => (
            <div key={label} title={`davon ${c.right} gewusst`}>
              <span className="count">{c.count.toLocaleString('de-DE')}</span>
              <span className="hint">{label}</span>
            </div>
          ))}
          <p className="hint">gelernte Vokabeln</p>
        </div>
      )}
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
            {misses > 0 && <span className="misses">❌ {misses}× nicht gewusst</span>}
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
