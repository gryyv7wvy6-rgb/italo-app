// Geschlecht eines italienischen Substantivs anhand des Artikels erkennen.
// Gibt 'M' (männlich), 'W' (weiblich) oder undefined (kein Artikel, z. B. bei Verben) zurück.

// Häufige weibliche Wörter mit l', die man an der Endung nicht erkennt
const FEMININE_E = new Set(['arte', 'estate', 'immagine', 'origine', 'abitudine', 'automobile', 'ombra', 'unità'])

export function genderOf(italian: string): 'M' | 'W' | undefined {
  const w = italian.trim().toLowerCase()
  if (/^(il|lo|i|gli|un|uno)\s/.test(w)) return 'M'
  if (/^(la|le|una)\s/.test(w)) return 'W'
  if (/^un['’]/.test(w)) return 'W' // un' steht nur vor weiblichen Wörtern
  if (/^l['’]/.test(w)) {
    // l' steht vor Vokalen: dann entscheidet meist die Endung
    const noun = w.slice(2).trim().split(/\s/)[0]
    if (FEMININE_E.has(noun) || /(a|à|ione|tù)$/.test(noun)) return 'W'
    return 'M'
  }
  return undefined
}
