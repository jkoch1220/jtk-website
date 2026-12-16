# Redesign „Atelier“ (Dezember 2026)

## Ziel der Seite

Inhaber mittelständischer Betriebe in NRW sollen ein kostenloses 15-Minuten-Erstgespräch buchen. Der Weg dahin ist
Vertrauen: Der Besucher muss spüren, dass hier ein erfahrener, seriöser Berater sitzt, der kein teures IT-Projekt
anzettelt, das nie fertig wird (Brandscript, „innere Angst“).

## Woran das bisherige Design scheiterte

1. **Die Form widersprach der Botschaft.** Pixelschrift, Windows-XP-Dialoge, gerasterte Kanten, Lochrand, Ton-Schalter
   und ein Pixel-Bergspiel wirken verspielt und bastlerhaft. Wer Angst vor einem unseriösen IT-Projekt hat, sieht
   hier eher eine Spielwiese als einen Berater, dem er sein Büro anvertraut.
2. **Eine Farbe für alles.** Text, Linien, Knöpfe, Flächen und Grafiken waren im selben Violettblau. Ohne Kontrast
   fehlt Hierarchie: Der Handlungsaufruf hebt sich nicht ab, Nebentext in hellem Violett auf Grau ist für die
   Zielgruppe (oft 45 plus) mühsam zu lesen.
3. **Keine echten Bilder.** Die Seite zeigte gezeichnete Rechnungen, Pixel und Dialoge, aber nie die Welt des Kunden:
   Halle, Werkstatt, Büro. Hochwertige Seiten leben von ruhiger Fotografie und Luft.
4. **Zu viele laute Momente.** Stempel, Durchschläge, Klebestreifen, Farbkontrollstreifen, harte Versatzschatten:
   Jedes Detail ruft „Schau her“, zusammen ergibt das Unruhe statt Souveränität.
5. **Gesicht fehlt.** „Ein Ansprechpartner“ ist das stärkste Versprechen, aber es gibt kein Foto von Julian. Das ist
   der größte verbleibende Hebel (siehe unten).

## Was sich ändert

- Neue Ebene `src/styles/edition.css` über dem bestehenden System: warmes Papier, fast schwarze Tinte, das
  JTK-Violettblau nur noch als Akzent (Fokus, Hover). Dunkelmodus neutral statt violett (`nacht.css`).
- Fünf Fotos, erzeugt mit **Nano Banana 3** (Google, über Higgsfield), in `src/assets/bilder/`. Astro liefert sie als
  responsive WebP aus. Keine Personen, keine echten Firmen, kein Text im Bild.
- Hero: Büro im Morgenlicht statt Rechnung mit Stempel. Problem-Band: nächtlicher Schreibtisch mit Altrechner statt
  gemaltem Desktop-Hügel, die Dialoge bleiben interaktiv. Ergebnis: Werkstatt. Ansprechpartner: Bergfoto statt
  Pixel-Panorama. Erstgespräch: Kaffee und Notizbuch.
- Pixelschrift ersetzt durch Mona Sans in angepasster Größe; Rasterkanten, Marginalien, Lochrand und
  Kontrollstreifen ausgeblendet; Knöpfe rund, Fenster als ruhige Karten, Haarlinien statt 2-px-Rahmen.
- Inhalte, Texte, Struktur, Skripte, Check, KI-Demos und Formular bleiben unverändert.

## Nächster Hebel

Ein echtes Porträt von Julian (`public/julian.jpg`, siehe Haupt-README). Ein generiertes Gesicht wäre unehrlich;
ein professionelles Foto im gleichen warmen Licht wie die Bilder hier hebt das Vertrauen am stärksten.

## Vorher / Nachher

| Vorher | Nachher |
| --- | --- |
| ![](before-hero.jpg) | ![](after-hero.jpg) |
| ![](before-mobil.jpg) | ![](after-mobil.jpg) |
| ![](before-ganz.jpg) | ![](after-ganz.jpg) |

Dunkelmodus: ![](after-dunkel.jpg)
