export type Vocab = {
  id: string
  italian: string
  german: string
  createdAt: number
}

// Vokabeln, die vor der Server-Speicherung nur auf diesem Gerät lagen
const OLD_KEY = 'italo.vocab.v1'

export function takeLocalVocab(): [string, string][] {
  const raw = localStorage.getItem(OLD_KEY)
  if (raw === null) return []
  try {
    return (JSON.parse(raw) as Vocab[]).map((v) => [v.italian, v.german])
  } catch {
    return []
  }
}

export const forgetLocalVocab = () => localStorage.removeItem(OLD_KEY)
