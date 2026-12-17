// Texte der Startseite. Jede Aussage stützt sich auf das Briefing vom Dezember 2026 oder auf bisherige Texte der
// Website (Stand 52b4d3f). Keine absoluten Versprechen: beschreiben, was die Lösung tut.

export interface Eintrag {
  titel: string;
  text: string;
}

/** Vier Leistungen, je Problem, Lösung und Ergebnis in drei Sätzen */
export const leistungen: Eintrag[] = [
  {
    titel: "Individuelle Software, ERP und CRM",
    text: "Kundendaten, Angebote und Termine stehen in Excel-Listen, E-Mails und im Kopf einzelner Mitarbeiter. Ich baue ein Programm, das Ihren Ablauf vom Angebot bis zur Rechnung abbildet. Alle arbeiten mit denselben Daten, und jeder sieht, wo ein Auftrag steht.",
  },
  {
    titel: "Schnittstellen zwischen bestehenden Programmen",
    text: "Eine Bestellung aus dem Shop tippt jemand in die Warenwirtschaft und noch einmal in die Buchhaltung. Ich verbinde die Programme, damit Daten nur einmal erfasst werden. Ihre Programme bleiben, die doppelte Eingabe entfällt.",
  },
  {
    titel: "KI-Automation für Anfragen, Dokumente und Rechnungen",
    text: "Jemand liest jede E-Mail, sucht die Angaben heraus und tippt sie ab. Eine KI liest Anfragen, Lieferscheine und Rechnungen aus und bereitet den Vorgang in Ihrem System vor. Ihr Team prüft und gibt frei, statt abzutippen.",
  },
  {
    titel: "KI-Telefonassistenten",
    text: "Das Telefon klingelt, während alle im Gespräch oder auf der Baustelle sind. Der Assistent nimmt Anrufe an, beantwortet Routinefragen und notiert Name, Nummer und Anliegen. Sie rufen vorbereitet zurück, statt den Anrufbeantworter abzuhören.",
  },
];

/** Zusammenarbeit in drei Schritten */
export const schritte: Eintrag[] = [
  {
    titel: "Erstgespräch",
    text: "15 Minuten, kostenlos, per Google Meet oder am Telefon. Sie schildern, wo im Büro Zeit verloren geht. Danach wissen Sie, ob sich ein Projekt lohnt und wo Sie anfangen sollten.",
  },
  {
    titel: "Umsetzung in Etappen zum Festpreis",
    text: "Sie bekommen einen Plan in Etappen. Jede Etappe hat einen festen Preis und ist für sich nutzbar. Nach jeder Etappe entscheiden Sie, ob es weitergeht.",
  },
  {
    titel: "Übergabe",
    text: "Code, Zugänge und Dokumentation gehören Ihnen. Ihr Team arbeitet von Anfang an mit und wird geschult. Ein anderer Entwickler kann jederzeit übernehmen.",
  },
];

export interface Frage {
  frage: string;
  /** Absätze; ein Link steht als [Text](/pfad/) im Text */
  antwort: string;
}

/** Fünf häufige Fragen. Bewusst ohne FAQPage-Auszeichnung: Google zeigt sie seit Mai 2026 nicht mehr an. */
export const fragen: Frage[] = [
  {
    frage: "Was kostet das?",
    antwort:
      "Das Erstgespräch ist kostenlos. Danach bekommen Sie einen Plan in Etappen, jede mit einem festen Preis, den Sie vorher kennen. Wie hoch er ist, hängt vom Umfang ab. Projekte beginnen bei 10.000 €. Was Sie die Handarbeit im Büro heute kostet, rechnet Ihnen der [Zeitfresser-Check](/zeitfresser-check/) aus.",
  },
  {
    frage: "Wie lange dauert ein Projekt?",
    antwort:
      "Das hängt vom Umfang ab. Deshalb teile ich jedes Vorhaben in Etappen, und jede Etappe ist für sich nutzbar. Sie warten also nicht monatelang auf einen Stichtag, sondern arbeiten mit jeder fertigen Etappe.",
  },
  {
    frage: "Muss ich meine Programme wechseln?",
    antwort:
      "Nein. Programme, die ihren Dienst tun, dürfen bleiben. Shop, Warenwirtschaft und Buchhaltung bekommen eine Verbindung, damit Daten nur einmal erfasst werden. Auch alte Programme lassen sich in den meisten Fällen anbinden.",
  },
  {
    frage: "Was ist mit dem Datenschutz?",
    antwort:
      "Wo Ihre Daten liegen, legen wir vor dem Start fest, zum Beispiel auf einem eigenen Server. So läuft auch die Plattform der Immobilienverwaltung KOCH. Setzt eine Lösung KI ein, erfahren Sie vorher, welcher Dienst welche Daten zu sehen bekommt. Was am Ende rausgeht, entscheidet Ihr Team.",
  },
  {
    frage: "Was passiert, wenn Sie ausfallen?",
    antwort:
      "Dann übernimmt ein anderer Entwickler. Code, Zugänge und Dokumentation gehören Ihnen. Bei der Immobilienverwaltung KOCH gehört dazu eine Anleitung, mit der die Verwaltung kleine Änderungen selbst machen kann.",
  },
];

/** „[Text](/pfad/)“ als Link, alles andere als Text. Nur für eigene, feste Texte gedacht. */
export function mitLinks(text: string): { text: string; href?: string }[] {
  const teile: { text: string; href?: string }[] = [];
  let rest = text;
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    const [ganz, linkText, href] = m;
    const vorher = rest.slice(0, rest.indexOf(ganz));
    if (vorher) teile.push({ text: vorher });
    teile.push({ text: linkText, href });
    rest = rest.slice(rest.indexOf(ganz) + ganz.length);
  }
  if (rest) teile.push({ text: rest });
  return teile;
}
