// Titel und Beschreibungen aller Seiten an einer Stelle. Titel höchstens 60 Zeichen, Beschreibung höchstens 155;
// die ersten 80 Zeichen tragen die Vorschau in WhatsApp.
const MARKE = " | JTK Consulting";

export const seiten = {
  start: {
    title: `IT-Beratung in Düsseldorf und NRW${MARKE}`,
    description:
      "IT-Beratung für Firmen mit 10 bis 200 Mitarbeitern in Düsseldorf und NRW: eigene Software, Schnittstellen und KI-Automation zum Festpreis je Etappe.",
  },
  tennismehl: {
    title: `Access abgelöst: Portal der Tennismehl GmbH${MARKE}`,
    description:
      "Ein eigenes Portal statt Access-Programm und Excel-Tourenplanung: 2.106 Altkunden mit Bestellhistorie übernommen, 433 Rechnungen in der ersten Saison.",
  },
  koch: {
    title: `Immobilienverwaltung KOCH: eine Plattform${MARKE}`,
    description:
      "Drei Dienste auf einer Plattform mit einem Backoffice: So arbeitet die Immobilienverwaltung KOCH, die Firma meines Bruders. Der Code gehört der Verwaltung.",
  },
  saalzentrum: {
    title: `Saalzentrum Düsseldorf: Belegungsplan${MARKE}`,
    description:
      "Wer nutzt wann welchen Raum? Der Belegungsplan für vier Säle und vier Nebenräume im Saalzentrum Düsseldorf, 1.820 Buchungen im Jahr 2025. Ein Ehrenamt.",
  },
  check: {
    title: `Zeitfresser-Check: Was kostet Büroarbeit?${MARKE}`,
    description:
      "Wie viel Zeit kostet Sie Büroarbeit von Hand? Sechs kurze Fragen, dann sehen Sie eine Schätzung in Stunden und Euro pro Jahr. Kostenlos, ohne Anmeldung.",
  },
  impressum: {
    title: `Impressum${MARKE}`,
    description: "Impressum von JTK Consulting, IT-Beratung in Düsseldorf: Anbieter, Anschrift und Kontakt.",
  },
  datenschutz: {
    title: `Datenschutz${MARKE}`,
    description:
      "Datenschutz bei JTK Consulting: welche Daten beim Besuch, bei einer Anfrage und bei der Terminbuchung anfallen und welche Rechte Sie haben.",
  },
  danke: {
    title: `Vielen Dank${MARKE}`,
    description: "Ihre Anfrage ist angekommen. Ich melde mich persönlich bei Ihnen.",
  },
  fehler: {
    title: `Seite nicht gefunden${MARKE}`,
    description: "Diese Seite gibt es nicht. Hier geht es zur Startseite, zu den Projekten und zum Erstgespräch.",
  },
} satisfies Record<string, { title: string; description: string }>;

for (const [seite, s] of Object.entries(seiten)) {
  if ([...s.title].length > 60) throw new Error(`Titel zu lang (${[...s.title].length}): ${seite}`);
  if ([...s.description].length > 155) throw new Error(`Beschreibung zu lang (${[...s.description].length}): ${seite}`);
}
