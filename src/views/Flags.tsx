// Kleine Fahnen als SVG (Flaggen-Emojis werden nicht überall angezeigt)

export function FlagIT() {
  return (
    <svg viewBox="0 0 3 2" className="flag" aria-label="Italienisch">
      <rect width="1" height="2" fill="#009246" />
      <rect x="1" width="1" height="2" fill="#fff" />
      <rect x="2" width="1" height="2" fill="#ce2b37" />
    </svg>
  )
}

export function FlagDE() {
  return (
    <svg viewBox="0 0 5 3" className="flag" aria-label="Deutsch">
      <rect width="5" height="1" fill="#000" />
      <rect y="1" width="5" height="1" fill="#dd0000" />
      <rect y="2" width="5" height="1" fill="#ffce00" />
    </svg>
  )
}
