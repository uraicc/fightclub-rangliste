# Fightclub Battlerap Rangliste

Mini-Webseite in HTML/CSS/JavaScript zur Berechnung und Anzeige einer Rangliste fuer Fightclub Battles.

## Features

- Liest Battle-Daten aus `fightclub_matches.csv`
- Berechnet automatisch die Rangliste
  - Sieg = 3 Punkte
  - Unentschieden = 1 Punkt
  - Niederlage = 0 Punkte
- Zeigt zwei Tabellen:
  - `Rangliste`
  - `Alle Battles`
- Dunkles Design im Fightclub-Stil
- `Punchline Pit` (`game.html`): kleines Browserspiel mit allen Namen aus der CSV. Alle stehen gleichzeitig im Pit, Punchlines schubsen, der letzte im Kreis holt 3 Punkte. Die Pit-Saison bleibt im Browser, die Karrierepunkte kommen aus der CSV.

## Projektstruktur

- `index.html` - Seitenstruktur
- `styles.css` - Design/Styling
- `app.js` - CSV-Parsing, Berechnung, Rendering
- `game.html`, `game.css`, `game.js` - Punchline Pit
- `fightclub_matches.csv` - Datenquelle

## CSV-Format

Die CSV-Datei muss folgende Header haben:

```csv
datum,name1,name2,runden_name1,runden_name2,ergebnis
```

Beispiel:

```csv
2026-04-01,Ares,Blaze,3,1,1
2026-04-02,Cipher,Drift,2,2,X
```

Hinweis: Die Webseite berechnet das Ergebnis aus den Rundenwerten selbst.

## Lokal starten

Im Projekt-Root (`C:\AI\Cursor`) einen lokalen Server starten:

```powershell
python -m http.server 8080
```

Dann im Browser:

- `http://127.0.0.1:8080/fightclub-rangliste/`
- Spiel: `http://127.0.0.1:8080/fightclub-rangliste/game.html`



Webseite:

- `https://uraicc.github.io/fightclub-rangliste/`
