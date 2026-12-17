// Drei Projekte: kurzer Text für die Startseite, dazu die Punkte der Unterseite. Jede Aussage ist belegt,
// die Quelle steht als Kommentar dahinter (Akten = src/data/praxis/*.ts im Stand 52b4d3f). Bilder sind
// reine Zuschnitte echter Aufnahmen vom Oktober 2026, nicht bearbeitet.
import type { ImageMetadata } from "astro";
import ablauf from "../assets/projekte/tennismehl-ablauf.webp";
import ablaufMobil from "../assets/projekte/tennismehl-ablauf-mobil.webp";
import liefernachweis from "../assets/projekte/tennismehl-liefernachweis.webp";
import datev from "../assets/projekte/tennismehl-datev.webp";
import datevMobil from "../assets/projekte/tennismehl-datev-mobil.webp";
import stammdaten from "../assets/projekte/koch-stammdaten.webp";
import stammdatenMobil from "../assets/projekte/koch-stammdaten-mobil.webp";
import energie from "../assets/projekte/koch-energieservice.webp";
import energieMobil from "../assets/projekte/koch-energieservice-mobil.webp";
import backoffice from "../assets/projekte/koch-backoffice.webp";
import backofficeMobil from "../assets/projekte/koch-backoffice-mobil.webp";
import foyer from "../assets/projekte/saalzentrum-foyer.webp";
import foyerMobil from "../assets/projekte/saalzentrum-foyer-mobil.webp";
import woche from "../assets/projekte/saalzentrum-woche.webp";
import wocheMobil from "../assets/projekte/saalzentrum-woche-mobil.webp";
import handy from "../assets/projekte/saalzentrum-handy.webp";
import handyTag from "../assets/projekte/saalzentrum-handy-tag.webp";
import ticket from "../assets/projekte/saalzentrum-ticket.webp";

export interface Aufnahme {
  src: ImageMetadata;
  /** eigener Ausschnitt für schmale Bildschirme, sonst gilt src */
  mobil?: ImageMetadata;
  /** stimmt für beide Ausschnitte */
  alt: string;
  unterschrift: string;
  /** was am Bild verändert ist oder woher die Daten stammen */
  hinweis: string;
  /** Handy-Aufnahme oder Dialog: höchstens so breit zeigen (CSS-Pixel) */
  maxBreite?: number;
}

export interface Punkt {
  titel: string;
  text: string;
  bilder?: Aufnahme[];
}

export interface Projekt {
  id: string;
  name: string;
  beziehung: string;
  titel: string;
  ausgangslage: string;
  umsetzung: string;
  ergebnis: string;
  /** höchstens zwei; text für die Startseite, genau für die Projektseite */
  zahlen: { wert: string; text: string; genau?: string }[];
  bild: Aufnahme;
  einleitung: string;
  punkte: Punkt[];
}

const ablaufBild: Aufnahme = {
  src: ablauf,
  mobil: ablaufMobil,
  alt: "So läuft ein Auftrag durch das Portal: Eingänge werden zu Projekten auf einer Tafel, mit der Zahl je Stufe von Angebot (3) über Lieferschein und Rechnung bis Bezahlt (392).",
  unterschrift: "So läuft ein Auftrag durch das Portal",
  hinweis: "Ausschnitt, Stand Oktober 2026",
};

const energieBild: Aufnahme = {
  src: energie,
  mobil: energieMobil,
  alt: "Formular des Energieservice mit Name, E-Mail-Adresse, der Wahl zwischen Strom und Gas und der letzten Jahresrechnung als PDF oder Foto.",
  unterschrift: "Energieservice, einer der drei Dienste",
  hinweis: "öffentliche Seite, Stand Oktober 2026",
};

const foyerBild: Aufnahme = {
  src: foyer,
  mobil: foyerMobil,
  alt: "Ansicht fürs Foyer: Saal 3 mit dem Pfeil „Treppe hoch links“ und dem laufenden Termin um 10 Uhr, zwei Stunden lang.",
  unterschrift: "Belegungsplan, Ansicht fürs Foyer",
  hinweis: "öffentliche Seite, Stand Oktober 2026",
};

export const projekte: Projekt[] = [
  {
    id: "tennismehl",
    name: "Tennismehl GmbH",
    beziehung: "Ich bin dort Mitgesellschafter.", // Briefing; index.astro:113
    titel: "Vom Access-Programm zum eigenen Portal", // tennismehl.ts:93
    ausgangslage:
      "Kunden und Bestellungen lagen in einem alten Access-Programm, die Touren in einer Excel-Datei. Lieferscheine kamen auf Papier zurück ins Büro.", // tennismehl.ts:110, 121–123
    umsetzung:
      "Ich habe ein eigenes Portal gebaut, in dem ein Auftrag von der Anfrage bis zur Rechnung an einer Stelle liegt. Die Altkunden sind samt vorhandener Bestellhistorie umgezogen, die Tourenplanung folgt zur Saison 2027.", // tennismehl.ts:135, 191–197, 233
    ergebnis:
      "Angebote, Lieferscheine und Rechnungen der ersten Saison liefen über das Portal. Die Rechnungen einer Lieferwoche schreibt das Büro heute mit einem Klick.", // tennismehl.ts:173, 277
    zahlen: [
      // Startseite im Wortlaut des Briefings, Projektseite genau
      {
        wert: "2.106",
        text: "Altkunden mit Bestellhistorie übernommen",
        genau: "von 2.187 Kunden aus Access übernommen, samt Bestellhistorie, soweit es eine gab",
      }, // tennismehl.ts:97, 195–197
      {
        wert: "433",
        text: "Rechnungen in der ersten Saison",
        genau: "Rechnungen in der ersten Saison bis Mai 2026, Neuausstellungen mitgezählt",
      }, // tennismehl.ts:173
    ],
    bild: ablaufBild,
    einleitung:
      "Die Tennismehl GmbH liefert Ziegelmehl für Tennisplätze. Von Ende Februar bis Mitte Mai fallen Telefon, Touren und Rechnungen zusammen. Ich bin dort Mitgesellschafter: Der eigene Betrieb ist mein erster Prüfstand, deshalb steht hier auch, was noch nicht fertig ist.", // tennismehl.ts:92, 110; Praxis.astro:38–39
    punkte: [
      {
        titel: "Anfragen und Bestellungen kommen ohne Abtippen an",
        text: "Anfragen aus dem Webformular stehen direkt im Portal, ein Klick macht daraus einen Vorgang mit Angebot. Bestellungen aus dem Onlineshop holt das Portal seit März 2026 selbst ab, etwa alle zehn Minuten. Vorher kamen Anfragen als Mail ins Postfach.", // tennismehl.ts:153–159; Portal 797caeb (09.12.2026)
        bilder: [ablaufBild],
      },
      {
        titel: "25 Jahre Kundendaten ziehen um",
        text: "Aus dem alten Programm sind 2.106 von 2.187 Kunden übernommen, samt Bestellhistorie, soweit es eine gab. Erst prüfen feste Regeln, im Graubereich hilft eine KI, Grenzfälle entscheidet das Büro. Was schon im Portal stand, überschreibt die Übernahme nicht.", // tennismehl.ts:191–197; mosaik.webp
      },
      {
        titel: "Der Fahrer bestätigt die Lieferung am Handy",
        text: "Auf dem Lieferschein steht ein QR-Code. Der Fahrer scannt ihn, tippt auf „Abgeladen“ und fotografiert Ware und Wiegeschein. Die Bilderkennung schlägt die Menge vor, gültig wird sie erst, wenn ein Mensch sie bestätigt.", // tennismehl.ts:212
        bilder: [
          {
            src: liefernachweis,
            alt: "Handy-Seite „Lieferung bestätigen“: Verein, Lieferadresse, 8 Tonnen Tennismehl, ein Feld für den Namen des Fahrers, der große Knopf „Abgeladen“ und der Hinweis, den Wiegeschein bereitzuhalten.",
            unterschrift: "Lieferung bestätigen, am Handy des Fahrers",
            hinweis: "Beispieldaten",
            maxBreite: 340,
          },
        ],
      },
      {
        titel: "Eine Lieferwoche, ein Klick",
        text: "Das Büro schreibt die Rechnungen einer ganzen Lieferwoche in einem Durchgang. Fehlt ein Wiegeschein, bleibt der Auftrag mit dem Grund in der Liste stehen. Die Ausgangsrechnungen eines Quartals gehen per Knopf an DATEV, nicht von selbst.", // tennismehl.ts:277
        bilder: [
          {
            src: datev,
            mobil: datevMobil,
            alt: "Übermittlung an DATEV: 31 Belege im dritten Quartal 2026, darunter der Knopf „Fehlende an DATEV senden“ für den einen, der noch fehlt.",
            unterschrift: "Ausgangsrechnungen eines Quartals",
            hinweis: "Betrag geschwärzt, Stand Oktober 2026",
          },
        ],
      },
      {
        titel: "Was noch aussteht",
        text: "Die Tourenplanung wechselt zur Saison 2027 aus Excel ins Portal. Dann laufen Liefernachweis, Rechnungen und Wochenplanung zum ersten Mal zusammen unter voller Last. Eine Grenze ist schon bekannt: Die Routen rechnen mit Pkw-Wegen und kennen keine Lkw-Sperren.", // tennismehl.ts:233, 309
      },
    ],
  },
  {
    id: "immobilienverwaltung-koch",
    name: "Immobilienverwaltung KOCH",
    beziehung: "Die Firma meines Bruders.", // koch.ts:54
    titel: "Vom Microsoft-Formular zur eigenen Plattform", // koch.ts:56
    ausgangslage:
      "Übernimmt die Verwaltung ein Haus, braucht sie von allen Eigentümern Stammdaten, Bankverbindung und SEPA-Mandat. Vorher gab es dafür ein Microsoft-Formular.", // koch.ts:72
    umsetzung:
      "Ich habe eine Plattform für drei Dienste gebaut: Stammdaten-Abfrage, Energieservice und Buchhaltungsservice. Jeder Eigentümer bekommt einen eigenen Link, und das Formular prüft die IBAN.", // koch.ts:115, 133
    ergebnis:
      "Die Verwaltung sieht alle Eingänge an einer Stelle. Seit Oktober 2026 läuft die Plattform auf einem eigenen Server, und der Code gehört ihr.", // koch.ts:133, 162, 191, 193
    zahlen: [{ wert: "3", text: "Dienste auf einer Plattform" }], // koch.ts:65–67
    bild: energieBild,
    einleitung:
      "Die Immobilienverwaltung KOCH betreut Eigentümergemeinschaften und Mietshäuser. Es ist die Firma meines Bruders. Übernimmt sie eine Gemeinschaft, braucht sie von allen Eigentümern Stammdaten, Bankverbindung und ein SEPA-Mandat.", // koch.ts:54–55, 72
    punkte: [
      {
        titel: "Ein eigener Link für jeden Eigentümer",
        text: "Jeder Eigentümer bekommt eine Einladung mit eigenem Link und QR-Code fürs Handy. Das Formular prüft die IBAN und findet Bank und BIC dazu. Nach dem Absenden verfällt der Link.", // koch.ts:115
        bilder: [
          {
            src: stammdaten,
            mobil: stammdatenMobil,
            alt: "Formular „Neues Formular erstellen“ im Backoffice: WEG-Nummer, Bezeichnung und Adresse der Gemeinschaft, dazu ein Feld für einen Hinweis.",
            unterschrift: "Neue Stammdaten-Abfrage anlegen",
            hinweis: "Beispielangaben",
          },
        ],
      },
      {
        titel: "Zwei neue Dienste auf derselben Plattform",
        text: "Für den Energieservice genügt ein Foto der letzten Jahresrechnung. Beim Buchhaltungsservice stellen Interessenten ihre Angebotsanfrage online, vorher gab es dafür nur einen Entwurf im Formularbaukasten.", // koch.ts:133, 135
        bilder: [energieBild],
      },
      {
        titel: "Alle Eingänge an einer Stelle",
        text: "Stammdaten, Energie-Anfragen und Angebotsanfragen liegen in einem Backoffice. Energie-Anfragen gibt die Verwaltung gebündelt an ihren Partner weiter.", // koch.ts:133, 191
        bilder: [
          {
            src: backoffice,
            mobil: backofficeMobil,
            alt: "Überblick im Backoffice mit einer Kachel je Bereich, darunter Verwaltung und Angebotsanfragen. Die Zähler sind geschwärzt.",
            unterschrift: "Ein Backoffice für alle Dienste",
            hinweis: "Zähler geschwärzt, Stand Oktober 2026",
          },
        ],
      },
      {
        titel: "Übergabe: Der Code gehört der Verwaltung",
        text: "Am 15. Oktober 2026 ist die Plattform auf einen eigenen Server umgezogen, die alten Links funktionieren weiter. Seitdem gehört der Code der Verwaltung. Eine Anleitung erklärt das System, damit sie kleine Änderungen selbst machen kann.", // koch.ts:162, 196
      },
    ],
  },
  {
    id: "saalzentrum",
    name: "Saalzentrum Düsseldorf",
    beziehung: "Ehrenamtlich, seit 2023.", // saalzentrum.ts:80
    titel: "Vom Kalender des Hauses zum Belegungsplan für alle", // saalzentrum.ts:82
    ausgangslage:
      "Viele Gruppen teilen sich vier Säle und vier Nebenräume. Die Termine standen in einem Google-Kalender, der nicht öffentlich einsehbar war.", // saalzentrum.ts:98, 107
    umsetzung:
      "Ich habe einen Belegungsplan gebaut, der diese Termine am Handy, am PC und in einer Ansicht fürs Foyer zeigt. Mängel melden die Gruppen über ein Formular, auf Wunsch mit Foto.", // saalzentrum.ts:82, 119, 146, 156
    ergebnis:
      "Wer wissen will, welcher Raum wann belegt ist, sieht ohne Anmeldung nach. Meldungen kommen mit Name und E-Mail-Adresse an.", // saalzentrum.ts:119, 156, 211
    zahlen: [{ wert: "1.820", text: "Raumbuchungen im Jahr 2025" }], // saalzentrum.ts:86–88
    bild: foyerBild,
    einleitung:
      "Das Saalzentrum ist ein Haus mit vier Sälen und vier Nebenräumen, das sich viele Gruppen teilen. Gebucht wird in einem zentralen Google-Kalender. Den Belegungsplan und die Mängelmeldung betreue ich seit 2023 ehrenamtlich.", // saalzentrum.ts:80, 98
    punkte: [
      {
        titel: "Ein Plan, den jeder ansehen kann",
        text: "Der Belegungsplan holt die Termine aus dem Google-Kalender des Hauses. Seit Februar 2024 sieht man ihn ohne Anmeldung, als Monat oder als Woche, auf Wunsch nur für einen Raum.", // saalzentrum.ts:119, 175
        bilder: [
          {
            src: woche,
            mobil: wocheMobil,
            alt: "Belegungsplan in der Wochenansicht: Termine mit Uhrzeit, Gruppe und Raumkürzel, am Wochenende mehrere Säle gleichzeitig belegt.",
            unterschrift: "Belegungsplan, Woche",
            hinweis: "öffentliche Seite, Ausschnitt, ein Titel geschwärzt",
          },
        ],
      },
      {
        titel: "Am Handy so einfach wie nötig",
        text: "Mein erster Entwurf für die neue Fassung war zu voll. Also habe ich reduziert: Monat und Woche, ein Raumfilter, ein Tag per Antippen.", // saalzentrum.ts:175–177
        bilder: [
          {
            src: handy,
            alt: "Belegungsplan am Handy: Oktober 2026 als Monatsraster, unter den belegten Tagen Punkte für die Belegungen.",
            unterschrift: "Monat am Handy",
            hinweis: "öffentliche Seite",
            maxBreite: 340,
          },
          {
            src: handyTag,
            alt: "Tagesseite am Handy für Dienstag, den 27. Oktober: vier Termine von 19 bis 21 Uhr mit Raum.",
            unterschrift: "Ein Tag am Handy",
            hinweis: "öffentliche Seite",
            maxBreite: 340,
          },
        ],
      },
      {
        titel: "Eine Ansicht fürs Foyer",
        text: "Für jeden Saal zeigt sie, was gerade läuft und was als Nächstes kommt, mit Pfeilen wie „Treppe hoch links“. Alle fünf Minuten lädt sie neu.", // saalzentrum.ts:146
        bilder: [foyerBild],
      },
      {
        titel: "Mängel melden, mit Foto",
        text: "Name und E-Mail-Adresse sind Pflicht, bis zu fünf Fotos lassen sich anhängen. Jede Meldung landet als Vorgang beim Team für die Instandhaltung. Vorher war oft nicht klar, von wem eine Meldung kam.", // saalzentrum.ts:156, 158
        bilder: [
          {
            src: ticket,
            alt: "Dialog „Ticket eröffnen“ mit den Pflichtfeldern Name, E-Mail, Betreff und Beschreibung und dem Knopf „Fotos hochladen“.",
            unterschrift: "Mangel melden",
            hinweis: "öffentliche Seite",
            maxBreite: 420,
          },
        ],
      },
    ],
  },
];
