// Verbindung zum Italo-Server (Vokabeln, Benutzer und Lernergebnisse liegen dort)
import type { Vocab } from './vocab'
import type { Direction, Progress, User } from './users'

async function call<T>(method: string, url: string, body?: unknown): Promise<T> {
  const res = await fetch(`./api/${url}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`Server antwortet mit ${res.status}`)
  return res.json() as Promise<T>
}

export const api = {
  data: () => call<{ vocab: Vocab[]; users: User[] }>('GET', 'data'),
  addVocab: (pairs: [string, string][]) => call<{ added: number }>('POST', 'vocab', { pairs }),
  addTop100: () => call<{ added: number; total: number }>('POST', 'vocab/top100'),
  deleteVocab: (id: string) => call('DELETE', `vocab/${encodeURIComponent(id)}`),
  addUser: (name: string) => call<User>('POST', 'users', { name }),
  progress: (userId: string) => call<Progress>('GET', `progress/${encodeURIComponent(userId)}`),
  record: (userId: string, direction: Direction, vocabId: string, known: boolean) =>
    call('POST', `progress/${encodeURIComponent(userId)}`, { direction, vocabId, known }),
}
