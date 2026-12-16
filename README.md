# Italo – Vokabeltrainer für Italienisch

Eine Web-App zum Lernen eigener Italienisch-Vokabeln. Läuft im Browser und lässt sich am Handy
auf den Startbildschirm legen („Zum Home-Bildschirm hinzufügen“), dann verhält sie sich wie eine normale App.

## Was schon geht
- Vokabeln (Italienisch / Deutsch) von Hand anlegen und löschen
- Karteikarten-Modus mit Lernkartei: gewusste Wörter kommen erst nach 1, 2, 4, 8, 16 Tagen wieder
- Die Vokabeln werden auf dem Gerät gespeichert (kein Konto nötig)

## Geplant
- 📷 Vokabeln per Foto der eigenen Notizen einlesen (Texterkennung per KI)
- Weitere Lernformen: Multiple Choice, Eintippen, Abfrage in beide Richtungen
- Lernstatistik

## Technik (für Entwickler)
React + TypeScript + Vite, als PWA (vite-plugin-pwa). Veröffentlichung auf Hostinger (Inhalt von `dist/` nach `npm run build`).

```bash
npm install
npm run dev     # lokal starten
npm run build   # fertige Version bauen
```
