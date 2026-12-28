# Italo – Vokabeltrainer für Italienisch

Eine Web-App zum Lernen eigener Italienisch-Vokabeln. Läuft im Browser und lässt sich am Handy
auf den Startbildschirm legen („Zum Home-Bildschirm hinzufügen“), dann verhält sie sich wie eine normale App.

## Was schon geht
- Vokabeln (Italienisch / Deutsch) von Hand anlegen, löschen oder als Liste hochladen (Text, CSV, Excel)
- Die 100 häufigsten Wörter sind von Anfang an drin
- Karteikarten in beide Richtungen (IT → DE und DE → IT, Umschalter oben per Fahne)
- Mehrere Benutzer (Heiko, Alice, weitere hinzufügbar), Lernergebnisse pro Benutzer
- Lernen: alle Vokabeln zufällig oder nur die nicht gewussten; Zähler der gelernten Vokabeln pro Benutzer (Woche, Monat, Jahr, gesamt)
- Auf den Lernkarten: Geschlecht hinter Substantiven (m/f), bei Verben ausklappbare Zeitformen
- Bereich „Verben“: die 100 häufigsten Verben (auch nur die unregelmäßigen auswählbar) mit Presente, Passato prossimo, Imperfetto, Futuro und Condizionale, eine Karte pro Verb, Formen zum Üben verdeckbar; klickbare Regeln für -are, -ere, -ire
- PIN-Schutz: beim ersten Öffnen wird eine PIN festgelegt, ohne sie kommt niemand an die Daten
- Alles wird auf dem Server gespeichert, damit jeder auf seinem eigenen Handy lernen kann

## Geplant
- 📷 Vokabeln per Foto der eigenen Notizen einlesen (Texterkennung per KI)
- Weitere Lernformen: Multiple Choice, Eintippen
- Lernstatistik

## Technik (für Entwickler)
Frontend: React + TypeScript + Vite als PWA (vite-plugin-pwa).
Server: Express (`server/index.js`) liefert `dist/` aus und speichert Daten in MySQL
(Zugangsdaten aus `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`).
Läuft auf Hostinger als Node.js-App und wird bei jedem Push automatisch neu gebaut.

Zusätzlich ist die App unter https://nidodeigufi.com/italiano erreichbar: Die GitHub Action
`wp-italiano.yml` baut sie mit `npm run build:wp` (API zeigt auf den Node-Server https://italo.nidodeigufi.com) und legt das
Ergebnis in den Branch `wp-italiano`; Hostinger holt diesen Branch per Git in den Ordner
`public_html/italiano` der WordPress-Seite. Die WordPress-Seite selbst wird dabei nicht verändert.

```bash
npm install
npm run build && npm start   # Server auf Port 3000 (braucht MySQL)
npm run dev                  # Frontend mit Hot-Reload, leitet /api an Port 3000 weiter
```
