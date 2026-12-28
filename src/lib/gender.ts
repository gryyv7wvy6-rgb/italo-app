// Geschlecht eines italienischen Substantivs anhand des Artikels erkennen.
// Gibt 'm' (männlich), 'f' (weiblich) oder undefined (kein Artikel, z. B. bei Verben) zurück.

// Häufige weibliche Wörter mit l', die man an der Endung nicht erkennt
const FEMININE_E = new Set(['arte', 'estate', 'immagine', 'origine', 'abitudine', 'automobile', 'ombra', 'unità'])

export function genderOf(italian: string): 'm' | 'f' | undefined {
  const w = italian.trim().toLowerCase()
  if (/^(il|lo|i|gli|un|uno)\s/.test(w)) return 'm'
  if (/^(la|le|una)\s/.test(w)) return 'f'
  if (/^un['’]/.test(w)) return 'f' // un' steht nur vor weiblichen Wörtern
  if (/^l['’]/.test(w)) {
    // l' steht vor Vokalen: dann entscheidet meist die Endung
    const noun = w.slice(2).trim().split(/\s/)[0]
    if (FEMININE_E.has(noun) || /(a|à|ione|tù)$/.test(noun)) return 'f'
    return 'm'
  }
  return undefined
}
