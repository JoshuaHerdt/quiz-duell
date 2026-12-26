# Quiz Duell

Online-Quiz für 1 bis 6 Leute im Browser. Raum öffnen, Code oder QR teilen, jeder spielt am eigenen Gerät.

- Zwei Boards mit je 6 Kategorien (100, 200, 300, 500 Punkte), Board 2 zählt doppelt
- Antworten werden eingetippt und automatisch bewertet, Tippfehler sind erlaubt
- Falsch oder keine Antwort kostet 50 %, danach haben die anderen 7 Sekunden zum Buzzern
- Klauen zählt halb: richtig +50 %, falsch −50 %
- Fragen-Pool mit 131 Kategorien: bis zu 12 aussuchen, auslosen lassen oder beides mischen
- 23 Mitmach-Kategorien, bei denen alle gleichzeitig spielen (Schätzen, Logo-Farbe mischen, Pin auf der Karte, Stoppuhr, Pixelbilder nachbauen, Zeichnen und mehr): Der Beste bekommt 300 Punkte, der Schlechteste verliert die Hälfte, bei allen anderen passiert nichts
- „Zwei Dumme, ein Gedanke“: Punkte für alle, die dasselbe schreiben wie jemand anderes
- „Lüg mich an!“: Alle erfinden eine falsche Antwort, dann wird abgestimmt. Die Wahrheit bringt die vollen Punkte, jeder Reingefallene bringt dem Lügner die Hälfte
- „Helena´s Vorschläge“: Reaktions-Duell (3, 2, 1, tippen bei Grün), Flächennetze im Kopf falten, Hauptstädte auf der Karte treffen und Teekesselchen auf Zeit. Bis auf das Reaktions-Duell zählen die Felder hier 100 bis 500 und werden nach unten hin schwerer
- Der Host spielt mit und kann im Host-Menü Punkte und Bewertungen ändern

## Eigene Fragen

Die Fragen liegen nach Themen sortiert in [`js/fragen/`](js/fragen), das Format ist in [`js/questions.js`](js/questions.js) erklärt. Die Mitmach-Kategorien stehen in [`js/fragen/mitmachen.js`](js/fragen/mitmachen.js) und [`js/fragen/runde.js`](js/fragen/runde.js) (dort dürfen es mehr als 4 Fragen sein, dann wird ausgelost), ihre Wertung in [`js/mitmachen.js`](js/mitmachen.js). Gestaffelte Kategorien stehen in [`js/fragen/helena.js`](js/fragen/helena.js), die 3D-Bilder rechnet [`js/raum.js`](js/raum.js). Es braucht mindestens 12 Kategorien mit je 4 Fragen.

## Selbst gebaute Kategorien und Bestenliste

Im Hauptmenü kann jeder mit „Kategorie bauen“ vier Fragen mit eigenen Punkten anlegen. Sie stehen dann im Fragen-Pool unter „User erstellt“, gespeichert in einer Firebase Realtime Database ([`js/cloud.js`](js/cloud.js)). Dort liegt auch die Bestenliste, eingetragen am Ende jedes Spiels.

Einrichten: In [`js/firebase.js`](js/firebase.js) die Datenbank-Adresse und den Web-API-Schlüssel eintragen, in Firebase die anonyme Anmeldung einschalten und die Regeln aus [`firebase-regeln.json`](firebase-regeln.json) unter Realtime Database → Regeln einfügen. Ohne Firebase speichert alles nur auf dem jeweiligen Gerät.

Sets im Fragen-Pool (gespeicherte Auswahl mit eigenem Namen) liegen immer nur auf dem Gerät.

## Lokal starten

```bash
npm start   # http://localhost:8123
npm test    # Spielregeln, Bewertung, Fragenkatalog
```

## Technik

Reines HTML, CSS und JavaScript ohne Build. Die Geräte sind direkt per WebRTC verbunden. Das Spiel läuft im Browser des Hosts, der öffentliche [PeerJS](https://peerjs.com)-Server vermittelt nur die Verbindung. Schließt der Host die Seite, pausiert das Spiel, bis er zurückkommt.

Studio, Logo, Intro, Buzzer und die Nahaufnahmen sind in Blender gebaut. Der Pokal ist in Autodesk Fusion konstruiert und in Blender gerendert. Verwendet werden außerdem [PeerJS](https://github.com/peers/peerjs), [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) und [flag-icons](https://github.com/lipis/flag-icons) (alle MIT), Logo-Umrisse aus [Simple Icons](https://simpleicons.org) (CC0), Karten aus [Natural Earth](https://www.naturalearthdata.com) (gemeinfrei) sowie die Schriften Big Shoulders Display und Figtree (SIL Open Font License).

Marken und Logos gehören ihren jeweiligen Inhabern und kommen nur als Quizfrage vor.

Inspiriert von Quizshows auf YouTube und Twitch, ohne Verbindung zu deren Machern.
