import { useEffect, useState } from 'react'
import { addPairs, loadVocab, saveVocab, type Vocab } from './lib/vocab'
import { TOP100 } from './lib/top100'
import { WordList } from './views/WordList'
import { Flashcards } from './views/Flashcards'

type Tab = 'words' | 'learn'

export default function App() {
  const [vocab, setVocab] = useState<Vocab[]>(() => loadVocab() ?? addPairs([], TOP100).list)
  const [tab, setTab] = useState<Tab>('learn')

  useEffect(() => saveVocab(vocab), [vocab])

  return (
    <div className="app">
      <header>
        <h1>Italo</h1>
      </header>
      <main>
        {tab === 'words' && <WordList vocab={vocab} onChange={setVocab} />}
        {tab === 'learn' && <Flashcards key={vocab.length} vocab={vocab} onChange={setVocab} />}
      </main>
      <nav>
        <button className={tab === 'learn' ? 'active' : ''} onClick={() => setTab('learn')}>🧠 Lernen</button>
        <button className={tab === 'words' ? 'active' : ''} onClick={() => setTab('words')}>📒 Vokabeln</button>
      </nav>
    </div>
  )
}
