// Kleiner Server für Italo: liefert die App aus und speichert Vokabeln,
// Benutzer und Lernergebnisse in der MySQL-Datenbank auf Hostinger.
import express from 'express'
import mysql from 'mysql2/promise'
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import os from 'node:os'
import fs from 'node:fs'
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
  await db.query(`CREATE TABLE IF NOT EXISTS settings (
    k VARCHAR(50) PRIMARY KEY,
    v TEXT NOT NULL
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

  // Jede beantwortete Karte mit Zeitpunkt (für die Zähler Woche/Monat/Jahr)
  await db.query(`CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    at BIGINT NOT NULL,
    known TINYINT NOT NULL,
    INDEX idx_user_at (user_id, at)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`)
  await backfillReviews()

  // Umzug: Daten einmalig vom alten Server übernehmen (siehe migrate* unten)
  await importFromOldServer()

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

// Einmalig: Lernergebnisse von vor der Zähler-Einführung übernehmen
// (mit dem Zeitpunkt der letzten Abfrage der jeweiligen Vokabel)
async function backfillReviews() {
  const [[done]] = await db.query("SELECT v FROM settings WHERE k = 'reviews_backfilled'")
  if (done) return
  const [rows] = await db.query('SELECT user_id, right_count, wrong_count, at FROM progress')
  const values = []
  for (const r of rows) {
    for (let i = 0; i < r.right_count; i++) values.push([r.user_id, r.at, 1])
    for (let i = 0; i < r.wrong_count; i++) values.push([r.user_id, r.at, 0])
  }
  for (let i = 0; i < values.length; i += 1000) {
    await db.query('INSERT INTO reviews (user_id, at, known) VALUES ?', [values.slice(i, i + 1000)])
  }
  await db.query("INSERT IGNORE INTO settings (k, v) VALUES ('reviews_backfilled', ?)", [String(Date.now())])
}

// ---- Umzug auf einen neuen Server ----
// Beide Server laufen im selben Hostinger-Konto und teilen sich den Home-Ordner.
// ~/.italo-migration-token: geheimes Token, mit dem der alte Server seine Daten herausgibt.
// ~/.italo-migration: „<Datenbankname des neuen Servers> <Adresse des alten Servers>“.
// Nur der Server mit diesem Datenbanknamen holt sich die Daten, und nur einmal.
const TABLES = ['users', 'vocab', 'progress', 'reviews', 'settings']
// Home-Ordner des Kontos: $HOME kann im Hosting anders gesetzt sein, daher mehrere Orte prüfen
const homeDirs = [...new Set([os.homedir(), os.userInfo().homedir, `/home/${os.userInfo().username}`])]
const readHomeFile = (name) => {
  for (const dir of homeDirs) {
    try {
      return fs.readFileSync(path.join(dir, name), 'utf8').trim()
    } catch {
      // nächsten Ort probieren
    }
  }
  return ''
}
const migrationToken = () => {
  const t = readHomeFile('.italo-migration-token')
  return t.length >= 32 ? t : ''
}

async function importFromOldServer() {
  const [target, from] = readHomeFile('.italo-migration').split(/\s+/)
  if (!target || !from) return
  if (target !== process.env.DB_NAME) return console.log('Umzug: nicht für diese Datenbank')
  const [[done]] = await db.query("SELECT v FROM settings WHERE k = 'migrated_from'")
  if (done) return
  const token = migrationToken()
  if (!token) return console.error('Umzug: kein Token gefunden')
  const res = await fetch(`${from}/api/migrate/export`, { headers: { 'X-Migration-Token': token } })
  if (!res.ok) return console.error('Umzug: alter Server antwortet mit', res.status)
  const data = await res.json()
  for (const table of TABLES) {
    const rows = data[table] ?? []
    await db.query(`DELETE FROM ${table}`)
    if (!rows.length) continue
    const cols = Object.keys(rows[0])
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500).map((r) => cols.map((c) => r[c]))
      await db.query(`INSERT INTO ${table} (${cols.join(', ')}) VALUES ?`, [chunk])
    }
  }
  await db.query("INSERT INTO settings (k, v) VALUES ('migrated_from', ?)", [`${from} ${Date.now()}`])
  console.log('Umzug fertig:', TABLES.map((t) => `${t}=${(data[t] ?? []).length}`).join(', '))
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

// Die App unter nidodeigufi.com/italiano ruft diesen Server von einer anderen Adresse aus auf
const ALLOWED_ORIGINS = new Set(['https://nidodeigufi.com', 'https://www.nidodeigufi.com'])
app.use('/api', (req, res, next) => {
  const origin = req.get('Origin')
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-App-Pin')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
    res.setHeader('Access-Control-Max-Age', '86400')
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// ---- PIN-Schutz ----
// Die PIN wird beim allerersten Öffnen der App festgelegt und nur als Hash gespeichert.
// Jede Datenanfrage muss die PIN im Header „X-App-Pin“ mitschicken.

const PIN_FORMAT = /^\d{4,8}$/
const sha = (s) => createHash('sha256').update(s).digest('hex')
const okPins = new Set() // bereits geprüfte PINs (als SHA-256), spart die langsame Prüfung

async function storedPin() {
  const [rows] = await db.query("SELECT v FROM settings WHERE k = 'pin'")
  return rows[0] ? JSON.parse(rows[0].v) : null
}

function hashPin(pin, salt) {
  return scryptSync(pin, Buffer.from(salt, 'hex'), 32).toString('hex')
}

async function pinIsCorrect(pin) {
  if (typeof pin !== 'string' || !PIN_FORMAT.test(pin)) return false
  if (okPins.has(sha(pin))) return true
  const stored = await storedPin()
  if (!stored) return false
  const ok = timingSafeEqual(Buffer.from(hashPin(pin, stored.salt), 'hex'), Buffer.from(stored.hash, 'hex'))
  if (ok) okPins.add(sha(pin))
  return ok
}

// Schutz gegen Durchprobieren: höchstens 10 falsche Versuche pro 15 Minuten und Adresse
const failures = new Map()
const WINDOW = 15 * 60 * 1000
function tooManyFailures(ip) {
  const f = failures.get(ip)
  return f && f.count >= 10 && Date.now() - f.since < WINDOW
}
function noteFailure(ip) {
  const f = failures.get(ip)
  if (!f || Date.now() - f.since >= WINDOW) failures.set(ip, { count: 1, since: Date.now() })
  else f.count++
}

app.set('trust proxy', 1) // Hostinger steht als ein Proxy davor

const pinApi = express.Router()

pinApi.get('/status', async (_req, res) => {
  res.json({ set: !!(await storedPin()) })
})

pinApi.post('/setup', async (req, res) => {
  const pin = String(req.body?.pin ?? '')
  if (!PIN_FORMAT.test(pin)) return res.status(400).json({ error: 'Die PIN muss aus 4 bis 8 Ziffern bestehen.' })
  const salt = randomBytes(16).toString('hex')
  // INSERT IGNORE: eine schon festgelegte PIN kann hier nicht überschrieben werden
  const [result] = await db.query("INSERT IGNORE INTO settings (k, v) VALUES ('pin', ?)", [
    JSON.stringify({ salt, hash: hashPin(pin, salt) }),
  ])
  if (result.affectedRows === 0) return res.status(409).json({ error: 'Es gibt schon eine PIN.' })
  res.json({ ok: true })
})

pinApi.post('/check', async (req, res) => {
  if (tooManyFailures(req.ip)) return res.status(429).json({ error: 'Zu viele Versuche. Bitte in 15 Minuten nochmal.' })
  if (await pinIsCorrect(String(req.body?.pin ?? ''))) return res.json({ ok: true })
  noteFailure(req.ip)
  res.status(401).json({ error: 'Falsche PIN' })
})

app.use('/api/pin', pinApi)

// Gibt alle Daten für den Umzug heraus, nur mit dem Token aus ~/.italo-migration-token
app.get('/api/migrate/export', async (req, res) => {
  const token = migrationToken()
  const given = String(req.get('X-Migration-Token') ?? '')
  if (!token || given.length !== token.length || !timingSafeEqual(Buffer.from(given), Buffer.from(token))) {
    return res.status(404).json({ error: 'Nicht gefunden' })
  }
  const out = {}
  for (const table of TABLES) {
    const [rows] = await db.query(`SELECT * FROM ${table}`)
    out[table] = rows
  }
  console.log('Umzug: Daten wurden exportiert')
  res.json(out)
})

const api = express.Router()

api.use(async (req, res, next) => {
  if (tooManyFailures(req.ip)) return res.status(429).json({ error: 'Zu viele Versuche' })
  if (await pinIsCorrect(req.get('X-App-Pin'))) return next()
  noteFailure(req.ip)
  res.status(401).json({ error: 'PIN fehlt oder ist falsch' })
})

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
  await db.query('INSERT INTO reviews (user_id, at, known) VALUES (?, ?, ?)', [req.params.userId, Date.now(), k])
  res.json({ ok: true })
})

// Zähler: gelernte Karten seit Wochen-, Monats- und Jahresbeginn sowie insgesamt.
// Die Zeitgrenzen schickt die App mit, weil sie die Zeitzone des Handys kennt.
api.get('/stats/:userId', async (req, res) => {
  const since = (name) => Math.max(0, Number(req.query[name]) || 0)
  const [[r]] = await db.query(
    `SELECT
       SUM(at >= ?) AS week, SUM(at >= ? AND known = 1) AS weekRight,
       SUM(at >= ?) AS month, SUM(at >= ? AND known = 1) AS monthRight,
       SUM(at >= ?) AS year, SUM(at >= ? AND known = 1) AS yearRight,
       COUNT(*) AS total, SUM(known = 1) AS totalRight
     FROM reviews WHERE user_id = ?`,
    [since('week'), since('week'), since('month'), since('month'), since('year'), since('year'), req.params.userId],
  )
  const n = (x) => Number(x ?? 0)
  res.json({
    week: { count: n(r.week), right: n(r.weekRight) },
    month: { count: n(r.month), right: n(r.monthRight) },
    year: { count: n(r.year), right: n(r.yearRight) },
    total: { count: n(r.total), right: n(r.totalRight) },
  })
})

app.use('/api', api)
app.use('/api', (err, _req, res, _next) => {
  // gilt auch für Fehler im PIN-Teil
  console.error(err)
  res.status(500).json({ error: 'Serverfehler' })
})

// Die fertig gebaute App ausliefern
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
// index.html und der Service Worker dürfen nie aus dem Zwischenspeicher kommen,
// sonst bleiben Handys (vor allem iPhones) auf einer alten Version hängen
const noCache = /(index\.html|sw\.js|registerSW\.js|manifest\.webmanifest)$/
app.use(
  express.static(dist, {
    setHeaders: (res, file) => {
      if (noCache.test(file)) res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    },
  }),
)
app.get(/^(?!\/api).*/, (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
  res.sendFile(path.join(dist, 'index.html'))
})

const port = Number(process.env.PORT || 3000)
setup()
  .then(() => app.listen(port, () => console.log(`Italo läuft auf Port ${port}`)))
  .catch((err) => {
    console.error('Datenbank konnte nicht eingerichtet werden:', err)
    process.exit(1)
  })
