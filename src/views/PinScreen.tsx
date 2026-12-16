import { useState } from 'react'
import { api, ApiError, setPin } from '../lib/api'

// PIN-Abfrage beim Öffnen. Gibt es noch keine PIN, wird hier die erste festgelegt.
export function PinScreen({ firstTime, onUnlock }: { firstTime: boolean; onUnlock: () => void }) {
  const [pin, setPinInput] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!/^\d{4,8}$/.test(pin)) return setError('Die PIN muss aus 4 bis 8 Ziffern bestehen.')
    if (firstTime && pin !== repeat) return setError('Die beiden PINs stimmen nicht überein.')
    setBusy(true)
    try {
      await (firstTime ? api.pinSetup(pin) : api.pinCheck(pin))
      setPin(pin)
      onUnlock()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Keine Verbindung zum Server.')
    } finally {
      setBusy(false)
    }
  }

  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 8)

  return (
    <div className="app">
      <form className="pin" onSubmit={submit}>
        <h1>Italo</h1>
        <p>{firstTime ? 'Lege eine PIN fest (4 bis 8 Ziffern). Alle Benutzer melden sich damit an.' : 'Bitte PIN eingeben'}</p>
        <input
          type="password"
          inputMode="numeric"
          autoComplete={firstTime ? 'new-password' : 'current-password'}
          placeholder="PIN"
          value={pin}
          onChange={(e) => setPinInput(digits(e.target.value))}
          autoFocus
        />
        {firstTime && (
          <input
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            placeholder="PIN wiederholen"
            value={repeat}
            onChange={(e) => setRepeat(digits(e.target.value))}
          />
        )}
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={busy}>{firstTime ? 'PIN festlegen' : 'Öffnen'}</button>
      </form>
    </div>
  )
}
