import { useState } from 'react'
import { ENDINGS, PERSONS, VERBS, type Group, type Verb } from '../lib/verbs'

const byInf = (inf: string) => VERBS.find((v) => v.inf === inf)!

// ---- Regeln für regelmäßige Verben ----

const RULES: Record<Group, { title: string; example: string; extra?: string; text: React.ReactNode }> = {
  are: {
    title: 'Verben auf -are',
    example: 'parlare',
    text: (
      <>
        <p>Die größte Gruppe. Den <b>Stamm</b> erhältst du, indem du <b>-are</b> abschneidest: parl<s>are</s> → <b>parl-</b>. An den Stamm kommen die Endungen.</p>
        <ul>
          <li><b>Passato prossimo:</b> avere (oder essere) + Stamm + <b>-ato</b> → ho parlato</li>
          <li><b>Futur und Konditional:</b> aus dem a wird ein <b>e</b> → parl<b>e</b>rò, parl<b>e</b>rei</li>
          <li><b>-care / -gare:</b> vor i und e kommt ein <b>h</b>, damit es hart klingt → cerchi, paghiamo, cercherò</li>
          <li><b>-ciare / -giare:</b> das i fällt vor i und e weg → mangi (nicht mangii), mangerò</li>
        </ul>
      </>
    ),
  },
  ere: {
    title: 'Verben auf -ere',
    example: 'credere',
    text: (
      <>
        <p>Stamm = Infinitiv ohne <b>-ere</b>: cred<s>ere</s> → <b>cred-</b>.</p>
        <ul>
          <li><b>Passato prossimo:</b> avere (oder essere) + Stamm + <b>-uto</b> → ho creduto</li>
          <li><b>Futur und Konditional:</b> das e bleibt → cred<b>e</b>rò, cred<b>e</b>rei</li>
          <li><b>Achtung:</b> Viele -ere-Verben haben ein unregelmäßiges Partizip: prendere → preso, mettere → messo, scrivere → scritto, leggere → letto, chiudere → chiuso, vedere → visto</li>
          <li>Bei -cere / -gere ändert sich nur die Aussprache, nicht die Schreibung: leggo (hartes g), leggi (weiches g)</li>
        </ul>
      </>
    ),
  },
  ire: {
    title: 'Verben auf -ire',
    example: 'dormire',
    extra: 'capire',
    text: (
      <>
        <p>Stamm = Infinitiv ohne <b>-ire</b>: dorm<s>ire</s> → <b>dorm-</b>. Es gibt <b>zwei Typen</b> im Presente:</p>
        <ul>
          <li><b>Typ dormire:</b> normale Endungen (dormo, dormi, dorme …). Dazu gehören z. B. sentire, partire, aprire.</li>
          <li><b>Typ capire:</b> bei io, tu, lui/lei und loro kommt <b>-isc-</b> dazu → capisco, capisci, capisce, capiamo, capite, capiscono. Dazu gehören z. B. finire, preferire, pulire.</li>
          <li><b>Passato prossimo:</b> avere (oder essere) + Stamm + <b>-ito</b> → ho dormito</li>
          <li><b>Futur und Konditional:</b> das i bleibt → dorm<b>i</b>rò, dorm<b>i</b>rei</li>
        </ul>
      </>
    ),
  },
}

function RulePanel({ group }: { group: Group }) {
  const r = RULES[group]
  const ex = byInf(r.example)
  const extra = r.extra ? byInf(r.extra) : undefined
  const pres = group === 'ire' ? ENDINGS.presente.ire : ENDINGS.presente[group]
  return (
    <div className="rule">
      <h3>{r.title}</h3>
      {r.text}
      <table>
        <thead>
          <tr><th></th><th>Presente</th><th>Imperfetto</th><th>Futuro</th><th>Beispiel ({ex.inf})</th>{extra && <th>{extra.inf}</th>}</tr>
        </thead>
        <tbody>
          {PERSONS.map((p, i) => (
            <tr key={p}>
              <td className="person">{p}</td>
              <td>-{pres[i]}</td>
              <td>-{ENDINGS.imperfetto[group][i]}</td>
              <td>-{group === 'ire' ? 'ir' : 'er'}{ENDINGS.futuro[i]}</td>
              <td>{ex.tenses[0].forms[i]}</td>
              {extra && <td>{extra.tenses[0].forms[i]}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="hint">
        <b>Passato prossimo mit essere:</b> Verben der Bewegung oder Veränderung (andare, venire, partire, arrivare, tornare, uscire …) bilden es mit essere. Dann passt sich das Partizip an: sono andato (Mann) / sono andata (Frau), siamo andati / andate.
      </p>
    </div>
  )
}

// ---- Karte für ein Verb ----

function VerbCard({ verb, hidden }: { verb: Verb; hidden: boolean }) {
  const [shown, setShown] = useState<Set<string>>(new Set())
  const reveal = (k: string) => setShown((s) => new Set(s).add(k))
  return (
    <div className="verbcard">
      <div className="verbhead">
        <span className="big">{verb.inf}</span>
        <span className="answer">{verb.de}</span>
        <span className={`tag ${verb.irregular ? 'irr' : ''}`}>
          {verb.irregular ? 'unregelmäßig' : `regelmäßig (-${verb.group})`}
        </span>
      </div>
      {verb.tenses.map((t) => (
        <div className="tense" key={t.name}>
          <h4>{t.name} <span className="hint">{t.de}</span></h4>
          <div className="forms">
            {t.forms.map((f, i) => {
              const k = `${t.name}${i}`
              const covered = hidden && !shown.has(k)
              return (
                <div key={k} className="form">
                  <span className="person">{PERSONS[i]}</span>
                  {covered ? (
                    <button className="cover" onClick={() => reveal(k)}>?</button>
                  ) : (
                    <span>{f}</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Verbs() {
  const [rule, setRule] = useState<Group | null>(null)
  const [index, setIndex] = useState<number | null>(null)
  const [hidden, setHidden] = useState(false)
  const [filter, setFilter] = useState('')
  const [onlyIrregular, setOnlyIrregular] = useState(() => localStorage.getItem('italo.verbs.irregular') === '1')

  // Beim Blättern wieder oben auf der neuen Karte anfangen
  function go(i: number) {
    setIndex(i)
    window.scrollTo({ top: 0 })
  }

  function chooseIrregular(v: boolean) {
    setOnlyIrregular(v)
    setIndex(null)
    localStorage.setItem('italo.verbs.irregular', v ? '1' : '0')
  }

  // Auswahl (alle oder nur unregelmäßige); geblättert wird innerhalb dieser Auswahl
  const selection = onlyIrregular ? VERBS.filter((v) => v.irregular) : VERBS
  const irregularCount = VERBS.filter((v) => v.irregular).length
  const list = selection.filter(
    (v) => !filter || v.inf.includes(filter.toLowerCase()) || v.de.toLowerCase().includes(filter.toLowerCase()),
  )

  return (
    <section>
      <div className="modes">
        <button className={!onlyIrregular ? 'active' : ''} onClick={() => chooseIrregular(false)}>
          Alle Verben ({VERBS.length})
        </button>
        <button className={onlyIrregular ? 'active' : ''} onClick={() => chooseIrregular(true)}>
          Nur unregelmäßige ({irregularCount})
        </button>
      </div>
      <div className="rules">
        <span>Regeln:</span>
        {(['are', 'ere', 'ire'] as Group[]).map((g) => (
          <button key={g} className={rule === g ? 'active' : ''} onClick={() => setRule(rule === g ? null : g)}>
            -{g}
          </button>
        ))}
      </div>
      {rule && <RulePanel group={rule} />}

      {index === null ? (
        <>
          <input placeholder="Verb suchen (italienisch oder deutsch)" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <ul className="verblist">
            {list.map((v) => (
              <li key={v.inf}>
                <button onClick={() => setIndex(selection.indexOf(v))}>
                  <b>{v.inf}</b> <span>{v.de}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <div className="verbnav">
            <button onClick={() => setIndex(null)}>☰ Liste</button>
            <button onClick={() => setHidden(!hidden)}>{hidden ? '👁 Alle zeigen' : '🙈 Formen verdecken'}</button>
          </div>
          <VerbCard key={`${selection[index].inf}|${hidden}`} verb={selection[index]} hidden={hidden} />
          <div className="row">
            <button className="nav" disabled={index === 0} onClick={() => go(index - 1)}>← Zurück</button>
            <span className="hint">{index + 1} / {selection.length}</span>
            <button className="nav" disabled={index === selection.length - 1} onClick={() => go(index + 1)}>Weiter →</button>
          </div>
        </>
      )}
    </section>
  )
}
