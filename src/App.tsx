import { useCallback, useEffect, useState } from 'react'
import { forgetLocalVocab, takeLocalVocab, type Vocab } from './lib/vocab'
import { loadSettings, record, saveSettings, type Progress, type Settings, type User } from './lib/users'
import { api, getPin, setLockedHandler, type Stats } from './lib/api'
import { PinScreen } from './views/PinScreen'
import { WordList } from './views/WordList'
import { Flashcards } from './views/Flashcards'
import { Verbs } from './views/Verbs'
import { UserMenu } from './views/UserMenu'
import { FlagDE, FlagIT } from './views/Flags'

type Tab = 'words' | 'learn' | 'verbs'

// Notfall-Knopf: alte gespeicherte App-Versionen löschen und frisch laden
async function hardReload() {
  try {
    const regs = (await navigator.serviceWorker?.getRegistrations()) ?? []
    await Promise.all(regs.map((r) => r.unregister()))
    const keys = (await window.caches?.keys()) ?? []
    await Promise.all(keys.map((k) => caches.delete(k)))
  } finally {
    location.reload()
  }
}

function Problem({ text }: { text: string }) {
  return (
    <div className="app">
      <div className="empty">
        <p>⚠️ {text}</p>
        <button className="reload" onClick={hardReload}>🔄 App neu laden</button>
      </div>
    </div>
  )
}

function MainApp() {
  const [vocab, setVocab] = useState<Vocab[] | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [progress, setProgress] = useState<Progress>({})
  const [stats, setStats] = useState<Stats | null>(null)
  const [tab, setTab] = useState<Tab>('learn')
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    const data = await api.data()
    setVocab(data.vocab)
    setUsers(data.users)
    return data
  }, [])

  // Beim Start: Daten vom Server holen (und alte Vokabeln von diesem Gerät einmalig hochladen)
  useEffect(() => {
    ;(async () => {
      try {
        const local = takeLocalVocab()
        if (local.length) {
          await api.addVocab(local)
          forgetLocalVocab()
        }
        const data = await reload()
        const saved = loadSettings()
        const userId = data.users.some((u) => u.id === saved.userId) ? saved.userId! : data.users[0]?.id
        if (userId) {
          setProgress(await api.progress(userId))
          setStats(await api.stats(userId))
        }
        setSettings({ userId, direction: saved.direction ?? 'it-de', mode: saved.mode ?? 'all' })
      } catch {
        setError('Keine Verbindung zum Server. Bitte Internet prüfen und die App neu öffnen.')
      }
    })()
  }, [reload])

  useEffect(() => {
    if (settings) saveSettings(settings)
  }, [settings])

  const fail = () => setError('Das hat nicht geklappt. Bitte Internet prüfen und nochmal versuchen.')

  if (error) return <Problem text={error} />
  if (!vocab || !settings) return <div className="app"><p className="empty">Lade…</p></div>

  const { userId, direction, mode } = settings
  const update = (s: Partial<Settings>) => setSettings((old) => ({ ...old!, ...s }))

  async function selectUser(id: string) {
    try {
      const [p, st] = await Promise.all([api.progress(id), api.stats(id)])
      setProgress(p)
      setStats(st)
      update({ userId: id })
    } catch {
      fail()
    }
  }

  async function addUser(name: string) {
    try {
      const u = await api.addUser(name)
      setUsers((list) => [...list, u])
      await selectUser(u.id)
    } catch {
      fail()
    }
  }

  function onResult(vocabId: string, known: boolean) {
    setProgress((p) => record(p, direction, vocabId, known))
    // Zähler sofort hochzählen, ohne auf den Server zu warten
    const add = (c: { count: number; right: number }) => ({ count: c.count + 1, right: c.right + (known ? 1 : 0) })
    setStats((s) => s && { week: add(s.week), month: add(s.month), year: add(s.year), total: add(s.total) })
    api.record(userId, direction, vocabId, known).catch(fail)
  }

  async function addPairs(pairs: [string, string][]) {
    const { added } = await api.addVocab(pairs)
    await reload()
    return added
  }

  async function addTop100() {
    const { added } = await api.addTop100()
    await reload()
    return added
  }

  function removeVocab(id: string) {
    setVocab((list) => list!.filter((v) => v.id !== id))
    api.deleteVocab(id).catch(fail)
  }

  return (
    <div className="app">
      <header>
        <h1>Italo</h1>
        <button
          className="direction"
          onClick={() => update({ direction: direction === 'it-de' ? 'de-it' : 'it-de' })}
          aria-label="Lernrichtung wechseln"
        >
          {direction === 'it-de' ? <FlagIT /> : <FlagDE />}
          <span className="arrow">→</span>
          {direction === 'it-de' ? <FlagDE /> : <FlagIT />}
        </button>
        <UserMenu users={users} userId={userId} onSelect={selectUser} onAdd={addUser} />
      </header>
      <main>
        {tab === 'words' && (
          <WordList
            vocab={vocab}
            progress={progress}
            direction={direction}
            onAdd={addPairs}
            onAddTop100={addTop100}
            onRemove={removeVocab}
          />
        )}
        {tab === 'learn' && (
          <Flashcards
            key={`${userId}|${direction}|${mode}|${vocab.length}`}
            vocab={vocab}
            progress={progress}
            counts={stats}
            direction={direction}
            mode={mode}
            onModeChange={(m) => update({ mode: m })}
            onResult={onResult}
          />
        )}
        {tab === 'verbs' && <Verbs />}
      </main>
      <nav>
        <button className={tab === 'learn' ? 'active' : ''} onClick={() => setTab('learn')}>🧠 Lernen</button>
        <button className={tab === 'words' ? 'active' : ''} onClick={() => setTab('words')}>📒 Vokabeln</button>
        <button className={tab === 'verbs' ? 'active' : ''} onClick={() => setTab('verbs')}>🔤 Verben</button>
      </nav>
    </div>
  )
}

type Lock = 'checking' | 'setup' | 'enter' | 'open' | 'offline'

// Zeigt zuerst die PIN-Abfrage, danach die eigentliche App
export default function App() {
  const [lock, setLock] = useState<Lock>(() => (getPin() ? 'open' : 'checking'))

  useEffect(() => {
    setLockedHandler(() => setLock('enter'))
  }, [])

  useEffect(() => {
    if (lock !== 'checking') return
    api
      .pinStatus()
      .then((s) => setLock(s.set ? 'enter' : 'setup'))
      .catch(() => setLock('offline'))
  }, [lock])

  if (lock === 'open') return <MainApp />
  if (lock === 'offline') return <Problem text="Keine Verbindung zum Server. Bitte Internet prüfen und die App neu laden." />
  if (lock === 'checking') return <div className="app"><p className="empty">Lade…</p></div>
  return <PinScreen firstTime={lock === 'setup'} onUnlock={() => setLock('open')} />
}
