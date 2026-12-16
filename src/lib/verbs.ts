// Die 100 häufigsten italienischen Verben mit Konjugation in den gängigen Zeiten.
// Regelmäßige Formen werden nach den Regeln gebildet, Ausnahmen stehen direkt dabei.

export type Group = 'are' | 'ere' | 'ire'
export type Six = [string, string, string, string, string, string]

type VerbDef = {
  inf: string
  de: string
  aux?: 'essere' // Standard: avere
  isc?: boolean // -ire-Verben mit -isc- (capire: capisco)
  presente?: Six
  imperfetto?: Six
  participio?: string
  stem?: string // unregelmäßiger Stamm für Futur und Konditional (z. B. „sar“)
}

export type Tense = { name: string; de: string; forms: Six }
export type Verb = { inf: string; de: string; group: Group; irregular: boolean; tenses: Tense[] }

export const PERSONS: Six = ['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro']

const DEFS: VerbDef[] = [
  { inf: 'essere', de: 'sein', aux: 'essere', presente: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'], imperfetto: ['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano'], participio: 'stato', stem: 'sar' },
  { inf: 'avere', de: 'haben', presente: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'], stem: 'avr' },
  { inf: 'fare', de: 'machen, tun', presente: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'], imperfetto: ['facevo', 'facevi', 'faceva', 'facevamo', 'facevate', 'facevano'], participio: 'fatto', stem: 'far' },
  { inf: 'dire', de: 'sagen', presente: ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono'], imperfetto: ['dicevo', 'dicevi', 'diceva', 'dicevamo', 'dicevate', 'dicevano'], participio: 'detto', stem: 'dir' },
  { inf: 'potere', de: 'können, dürfen', presente: ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono'], stem: 'potr' },
  { inf: 'volere', de: 'wollen', presente: ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono'], stem: 'vorr' },
  { inf: 'dovere', de: 'müssen, sollen', presente: ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono'], stem: 'dovr' },
  { inf: 'sapere', de: 'wissen, können', presente: ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno'], stem: 'sapr' },
  { inf: 'andare', de: 'gehen, fahren', aux: 'essere', presente: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'], stem: 'andr' },
  { inf: 'venire', de: 'kommen', aux: 'essere', presente: ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono'], participio: 'venuto', stem: 'verr' },
  { inf: 'stare', de: 'sich befinden, bleiben', aux: 'essere', presente: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'], stem: 'star' },
  { inf: 'dare', de: 'geben', presente: ['do', 'dai', 'dà', 'diamo', 'date', 'danno'], stem: 'dar' },
  { inf: 'vedere', de: 'sehen', participio: 'visto', stem: 'vedr' },
  { inf: 'parlare', de: 'sprechen' },
  { inf: 'prendere', de: 'nehmen', participio: 'preso' },
  { inf: 'mettere', de: 'setzen, stellen, legen', participio: 'messo' },
  { inf: 'trovare', de: 'finden' },
  { inf: 'pensare', de: 'denken' },
  { inf: 'sentire', de: 'hören, fühlen' },
  { inf: 'lasciare', de: 'lassen, verlassen' },
  { inf: 'capire', de: 'verstehen', isc: true },
  { inf: 'mangiare', de: 'essen' },
  { inf: 'bere', de: 'trinken', presente: ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono'], imperfetto: ['bevevo', 'bevevi', 'beveva', 'bevevamo', 'bevevate', 'bevevano'], participio: 'bevuto', stem: 'berr' },
  { inf: 'vivere', de: 'leben, wohnen', participio: 'vissuto', stem: 'vivr' },
  { inf: 'lavorare', de: 'arbeiten' },
  { inf: 'chiamare', de: 'rufen, anrufen' },
  { inf: 'credere', de: 'glauben' },
  { inf: 'conoscere', de: 'kennen, kennenlernen', participio: 'conosciuto' },
  { inf: 'portare', de: 'bringen, tragen' },
  { inf: 'tenere', de: 'halten', presente: ['tengo', 'tieni', 'tiene', 'teniamo', 'tenete', 'tengono'], stem: 'terr' },
  { inf: 'uscire', de: 'ausgehen, hinausgehen', aux: 'essere', presente: ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono'] },
  { inf: 'partire', de: 'abfahren, abreisen', aux: 'essere' },
  { inf: 'arrivare', de: 'ankommen', aux: 'essere' },
  { inf: 'tornare', de: 'zurückkehren', aux: 'essere' },
  { inf: 'rimanere', de: 'bleiben', aux: 'essere', presente: ['rimango', 'rimani', 'rimane', 'rimaniamo', 'rimanete', 'rimangono'], participio: 'rimasto', stem: 'rimarr' },
  { inf: 'scrivere', de: 'schreiben', participio: 'scritto' },
  { inf: 'leggere', de: 'lesen', participio: 'letto' },
  { inf: 'aprire', de: 'öffnen', participio: 'aperto' },
  { inf: 'chiudere', de: 'schließen', participio: 'chiuso' },
  { inf: 'cominciare', de: 'anfangen, beginnen' },
  { inf: 'finire', de: 'beenden, aufhören', isc: true },
  { inf: 'aspettare', de: 'warten' },
  { inf: 'cercare', de: 'suchen' },
  { inf: 'pagare', de: 'bezahlen' },
  { inf: 'dormire', de: 'schlafen' },
  { inf: 'chiedere', de: 'fragen, bitten', participio: 'chiesto' },
  { inf: 'rispondere', de: 'antworten', participio: 'risposto' },
  { inf: 'piacere', de: 'gefallen', aux: 'essere', presente: ['piaccio', 'piaci', 'piace', 'piacciamo', 'piacete', 'piacciono'], participio: 'piaciuto' },
  { inf: 'guardare', de: 'anschauen' },
  { inf: 'comprare', de: 'kaufen' },
  { inf: 'abitare', de: 'wohnen' },
  { inf: 'entrare', de: 'hineingehen, eintreten', aux: 'essere' },
  { inf: 'correre', de: 'laufen, rennen', participio: 'corso' },
  { inf: 'morire', de: 'sterben', aux: 'essere', presente: ['muoio', 'muori', 'muore', 'moriamo', 'morite', 'muoiono'], participio: 'morto' },
  { inf: 'nascere', de: 'geboren werden', aux: 'essere', participio: 'nato' },
  { inf: 'scegliere', de: 'wählen, aussuchen', presente: ['scelgo', 'scegli', 'sceglie', 'scegliamo', 'scegliete', 'scelgono'], participio: 'scelto' },
  { inf: 'salire', de: 'hinaufgehen, einsteigen', aux: 'essere', presente: ['salgo', 'sali', 'sale', 'saliamo', 'salite', 'salgono'] },
  { inf: 'decidere', de: 'entscheiden', participio: 'deciso' },
  { inf: 'vincere', de: 'gewinnen', participio: 'vinto' },
  { inf: 'perdere', de: 'verlieren', participio: 'perso' },
  { inf: 'ricordare', de: 'sich erinnern' },
  { inf: 'dimenticare', de: 'vergessen' },
  { inf: 'studiare', de: 'lernen, studieren' },
  { inf: 'imparare', de: 'lernen' },
  { inf: 'insegnare', de: 'unterrichten, beibringen' },
  { inf: 'giocare', de: 'spielen' },
  { inf: 'suonare', de: 'spielen (Instrument), klingeln' },
  { inf: 'cantare', de: 'singen' },
  { inf: 'ballare', de: 'tanzen' },
  { inf: 'viaggiare', de: 'reisen' },
  { inf: 'camminare', de: 'gehen, spazieren' },
  { inf: 'cucinare', de: 'kochen' },
  { inf: 'lavare', de: 'waschen' },
  { inf: 'pulire', de: 'putzen, sauber machen', isc: true },
  { inf: 'preferire', de: 'bevorzugen, lieber mögen', isc: true },
  { inf: 'spedire', de: 'schicken, versenden', isc: true },
  { inf: 'offrire', de: 'anbieten, einladen', participio: 'offerto' },
  { inf: 'seguire', de: 'folgen' },
  { inf: 'servire', de: 'dienen, nötig sein' },
  { inf: 'costare', de: 'kosten', aux: 'essere' },
  { inf: 'succedere', de: 'passieren, geschehen', aux: 'essere', participio: 'successo' },
  { inf: 'sembrare', de: 'scheinen', aux: 'essere' },
  { inf: 'diventare', de: 'werden', aux: 'essere' },
  { inf: 'cadere', de: 'fallen', aux: 'essere', stem: 'cadr' },
  { inf: 'ridere', de: 'lachen', participio: 'riso' },
  { inf: 'piangere', de: 'weinen', participio: 'pianto' },
  { inf: 'spendere', de: 'ausgeben (Geld)', participio: 'speso' },
  { inf: 'vendere', de: 'verkaufen' },
  { inf: 'ricevere', de: 'erhalten, bekommen' },
  { inf: 'mandare', de: 'schicken' },
  { inf: 'usare', de: 'benutzen' },
  { inf: 'aiutare', de: 'helfen' },
  { inf: 'incontrare', de: 'treffen' },
  { inf: 'spiegare', de: 'erklären' },
  { inf: 'provare', de: 'versuchen, anprobieren' },
  { inf: 'tradurre', de: 'übersetzen', presente: ['traduco', 'traduci', 'traduce', 'traduciamo', 'traducete', 'traducono'], imperfetto: ['traducevo', 'traducevi', 'traduceva', 'traducevamo', 'traducevate', 'traducevano'], participio: 'tradotto', stem: 'tradurr' },
  { inf: 'rompere', de: 'kaputt machen, brechen', participio: 'rotto' },
  { inf: 'muovere', de: 'bewegen', participio: 'mosso' },
  { inf: 'accendere', de: 'anschalten, anzünden', participio: 'acceso' },
  { inf: 'spegnere', de: 'ausschalten, löschen', presente: ['spengo', 'spegni', 'spegne', 'spegniamo', 'spegnete', 'spengono'], participio: 'spento' },
]

// ---- Regeln für regelmäßige Verben ----

export const ENDINGS = {
  presente: {
    are: ['o', 'i', 'a', 'iamo', 'ate', 'ano'],
    ere: ['o', 'i', 'e', 'iamo', 'ete', 'ono'],
    ire: ['o', 'i', 'e', 'iamo', 'ite', 'ono'],
    isc: ['isco', 'isci', 'isce', 'iamo', 'ite', 'iscono'],
  },
  imperfetto: {
    are: ['avo', 'avi', 'ava', 'avamo', 'avate', 'avano'],
    ere: ['evo', 'evi', 'eva', 'evamo', 'evate', 'evano'],
    ire: ['ivo', 'ivi', 'iva', 'ivamo', 'ivate', 'ivano'],
  },
  futuro: ['ò', 'ai', 'à', 'emo', 'ete', 'anno'],
  condizionale: ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'],
  participio: { are: 'ato', ere: 'uto', ire: 'ito' },
} as const

const groupOf = (inf: string): Group =>
  inf.endsWith('are') ? 'are' : inf.endsWith('ire') ? 'ire' : 'ere'

// Rechtschreibregeln beim Anhängen einer Endung (nur bei -are-Verben):
// cerc + i → cerchi (h bleibt hart), mangi + iamo → mangiamo (kein doppeltes i)
function join(stem: string, ending: string, group: Group): string {
  if (group !== 'are') return stem + ending
  if (/[cg]$/.test(stem) && /^[ie]/.test(ending)) return stem + 'h' + ending
  if (stem.endsWith('i') && ending.startsWith('i')) return stem.slice(0, -1) + ending
  return stem + ending
}

const sixOf = (f: (e: string) => string, endings: readonly string[]) => endings.map(f) as Six

function futureStem(inf: string, group: Group): string {
  const stem = inf.slice(0, -3)
  if (group === 'ire') return stem + 'ir'
  if (group === 'ere') return stem + 'er'
  // -are → -er; -ciare/-giare verlieren das i, -care/-gare bekommen ein h
  if (/[cg]i$/.test(stem)) return stem.slice(0, -1) + 'er'
  if (/[cg]$/.test(stem)) return stem + 'her'
  return stem + 'er'
}

function build(d: VerbDef): Verb {
  const group = groupOf(d.inf)
  const stem = d.inf.slice(0, -3)
  const presente =
    d.presente ?? sixOf((e) => join(stem, e, group), d.isc ? ENDINGS.presente.isc : ENDINGS.presente[group])
  const imperfetto = d.imperfetto ?? sixOf((e) => stem + e, ENDINGS.imperfetto[group])
  const fstem = d.stem ?? futureStem(d.inf, group)
  const futuro = sixOf((e) => fstem + e, ENDINGS.futuro)
  const condizionale = sixOf((e) => fstem + e, ENDINGS.condizionale)
  const part = d.participio ?? stem + ENDINGS.participio[group]
  const auxForms = d.aux === 'essere' ? DEFS_ESSERE : DEFS_AVERE
  const passato = auxForms.map((a, i) => {
    if (d.aux !== 'essere') return `${a} ${part}`
    const base = part.slice(0, -1)
    return `${a} ${base}${i < 3 ? 'o/a' : 'i/e'}`
  }) as Six

  return {
    inf: d.inf,
    de: d.de,
    group,
    irregular: !!(d.presente || d.imperfetto || d.participio || d.stem),
    tenses: [
      { name: 'Presente', de: 'Gegenwart', forms: presente },
      { name: 'Passato prossimo', de: 'Perfekt (ich habe … gemacht)', forms: passato },
      { name: 'Imperfetto', de: 'Vergangenheit (ich machte …)', forms: imperfetto },
      { name: 'Futuro semplice', de: 'Zukunft (ich werde …)', forms: futuro },
      { name: 'Condizionale', de: 'Möglichkeitsform (ich würde …)', forms: condizionale },
    ],
  }
}

const DEFS_AVERE = ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno']
const DEFS_ESSERE = ['sono', 'sei', 'è', 'siamo', 'siete', 'sono']

export const VERBS: Verb[] = DEFS.map(build)

// Konjugation zu einer Vokabel finden. Verben aus der Top-50-Liste kommen von dort;
// andere Verben auf -are werden nach der Regel gebildet (die sind fast immer regelmäßig).
// German: deutsche Übersetzung, um z. B. „il mare“ (Meer) nicht für ein Verb zu halten.
export function verbFor(italian: string, german: string): (Verb & { generated: boolean }) | undefined {
  const word = italian.trim().toLowerCase()
  const known = VERBS.find((v) => v.inf === word)
  if (known) return { ...known, generated: false }
  const looksLikeGermanVerb = /^[a-zäöüß]+(en|ern|eln)\b/.test(german.trim()) && !/^(der|die|das|ein|eine)\s/i.test(german.trim())
  if (/^[a-z]+are$/.test(word) && looksLikeGermanVerb) return { ...build({ inf: word, de: german }), generated: true }
  return undefined
}
