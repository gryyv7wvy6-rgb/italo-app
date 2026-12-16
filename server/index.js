// Kleiner Server für Italo: liefert die App aus und speichert Vokabeln,
// Benutzer und Lernergebnisse in der MySQL-Datenbank auf Hostinger.
import express from 'express'
import mysql from 'mysql2/promise'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { TOP100 } from './top100.js'

const db = mysql.createPool({
  // „localhost“ kann auf IPv6 zeigen; Hostinger-MySQL lauscht auf 127.0.0.1
  host: !process.env.DB_HOST || process.env.DB_HOST === 'localhost' ? '127.0.0.1' : process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  charset: 'utf8mb4',
  connectionLimit: 5,
})

async function setup() {
  await db.query(`CREATE TABLE IF NOT EXISTS vocab (
    id VARCHAR(36) PRIMARY KEY,
    italian VARCHAR(255) NOT NULL,
    german VARCHAR(255) NOT NULL,
    created_at BIGINT NOT NULL,
    UNIQUE KEY uniq_italian (italian)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await db.query(`CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at BIGINT NOT NULL
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await db.query(`CREATE TABLE IF NOT EXISTS progress (
    user_id VARCHAR(36) NOT NULL,
    direction VARCHAR(5) NOT NULL,
    vocab_id VARCHAR(36) NOT NULL,
    right_count INT NOT NULL DEFAULT 0,
    wrong_count INT NOT NULL DEFAULT 0,
    last VARCHAR(5) NOT NULL,
    at BIGINT NOT NULL,
    PRIMARY KEY (user_id, direction, vocab_id)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)

  // Beim allerersten Start: Heiko, Alice und die Top 100
  const [[{ n: users }]] = await db.query('SELECT COUNT(*) AS n FROM users')
  if (users === 0) {
    const now = Date.now()
    await db.query('INSERT INTO users (id, name, created_at) VALUES ?', [
      [[randomUUID(), 'Heiko', now], [randomUUID(), 'Alice', now + 1]],
    ])
  }
  const [[{ n: words }]] = await db.query('SELECT COUNT(*) AS n FROM vocab')
  if (words === 0) await addVocab(TOP100)
}

const clean = (s) => String(s ?? '').trim().slice(0, 255)

async function addVocab(pairs) {
  const now = Date.now()
  const rows = pairs
    .map(([it, de], i) => [randomUUID(), clean(it), clean(de), now + i])
    .filter(([, it, de]) => it && de)
  if (!rows.length) return 0
  // Wörter, die es schon gibt, werden übersprungen
  const [res] = await db.query('INSERT IGNORE INTO vocab (id, italian, german, created_at) VALUES ?', [rows])
  return res.affectedRows
}

const app = express()
app.use(express.json({ limit: '2mb' }))

const api = express.Router()

api.get('/data', async (_req, res) => {
  const [vocab] = await db.query('SELECT id, italian, german, created_at AS createdAt FROM vocab ORDER BY created_at')
  const [users] = await db.query('SELECT id, name FROM users ORDER BY created_at')
  res.json({ vocab, users })
})

api.post('/vocab', async (req, res) => {
  const pairs = Array.isArray(req.body?.pairs) ? req.body.pairs : []
  const added = await addVocab(pairs.slice(0, 5000))
  res.json({ added })
})

api.post('/vocab/top100', async (_req, res) => {
  res.json({ added: await addVocab(TOP100), total: TOP100.length })
})

api.delete('/vocab/:id', async (req, res) => {
  await db.query('DELETE FROM vocab WHERE id = ?', [req.params.id])
  await db.query('DELETE FROM progress WHERE vocab_id = ?', [req.params.id])
  res.json({ ok: true })
})

api.post('/users', async (req, res) => {
  const name = clean(req.body?.name).slice(0, 100)
  if (!name) return res.status(400).json({ error: 'Name fehlt' })
  const user = { id: randomUUID(), name }
  await db.query('INSERT INTO users (id, name, created_at) VALUES (?, ?, ?)', [user.id, name, Date.now()])
  res.json(user)
})

api.get('/progress/:userId', async (req, res) => {
  const [rows] = await db.query(
    'SELECT direction, vocab_id, right_count, wrong_count, last, at FROM progress WHERE user_id = ?',
    [req.params.userId],
  )
  const progress = {}
  for (const r of rows) {
    progress[`${r.direction}:${r.vocab_id}`] = { right: r.right_count, wrong: r.wrong_count, last: r.last, at: Number(r.at) }
  }
  res.json(progress)
})

api.post('/progress/:userId', async (req, res) => {
  const { direction, vocabId, known } = req.body ?? {}
  if (!['it-de', 'de-it'].includes(direction) || !vocabId) return res.status(400).json({ error: 'Ungültig' })
  const k = known ? 1 : 0
  await db.query(
    `INSERT INTO progress (user_id, direction, vocab_id, right_count, wrong_count, last, at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE right_count = right_count + VALUES(right_count),
       wrong_count = wrong_count + VALUES(wrong_count), last = VALUES(last), at = VALUES(at)`,
    [req.params.userId, direction, String(vocabId), k, 1 - k, k ? 'right' : 'wrong', Date.now()],
  )
  res.json({ ok: true })
})

app.use('/api', api)
app.use('/api', (err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Serverfehler' })
})

// Die fertig gebaute App ausliefern
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
app.use(express.static(dist))
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))

const port = Number(process.env.PORT || 3000)
setup()
  .then(() => app.listen(port, () => console.log(`Italo läuft auf Port ${port}`)))
  .catch((err) => {
    console.error('Datenbank konnte nicht eingerichtet werden:', err)
    process.exit(1)
  })
