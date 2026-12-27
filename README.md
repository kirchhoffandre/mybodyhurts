# My body hurts – Schmerzkarte

Ein drehbares 3D-Modell des Körpers, auf dem du Schmerzstellen genau markieren und für den Arztbesuch zusammenfassen kannst.

- Männlicher und weiblicher Körper
- Muskeln, Skelett, Bänder, Sehnen, Nerven, Faszien, Gelenke und große Blutgefäße, einzeln oder zusammen
- Körper von vorn, von der Seite oder von oben aufschneiden
- Schmerzstärke, Schmerzart, Ausstrahlung und Verlauf festhalten
- Bild, Textbericht und einseitiges PDF für die Praxis
- Namen auf Deutsch, Englisch und Latein

## Öffnen

`index.html` herunterladen und im Browser öffnen. Eine Installation ist nicht nötig. Beim Laden wird die 3D-Bibliothek Three.js aus dem Internet geholt.

## Daten

Alle Eingaben bleiben im eigenen Browser. Die App schickt sie nirgendwohin.

## Wichtig

Die App stellt keine Diagnose. Sie nennt nur, was an einer Stelle häufig vorkommt. Formen und Lage sind vereinfacht, und die Texte sind nicht medizinisch geprüft. Im Notfall den Notruf wählen (112 in Europa).

## Prüfskript

`node check/attachments.cjs` misst, ob Muskeln, Gelenke und Gefäße am Modell dort liegen, wo sie hingehören. Dafür wird Playwright gebraucht.
