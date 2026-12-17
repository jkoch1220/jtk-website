// Zeitfresser-Check auf /zeitfresser-check: Fragen, Rechnung und Texte des Ergebnisses.
// Namen, ids, Einheiten und Arten der fünf Aufgaben sind fest: Statistik und Portal gruppieren danach.
import { ARBEITSTAGE, ARBEITSWOCHEN, STUNDENSATZ, runden, urteilStufe } from "./richtwerte";

export type Einheit = "Tag" | "Woche" | "Monat";
export type Aufgabe = {
  id: string;
  name: string;
  frage: string;
  hilfe: string;
  feldEinheit: string;
  einheit: Einheit;
  art: "vorgaenge" | "minuten";
  minutenJe: number;
  max: number;
  einzahl: string;
  mehrzahl: string;
  posten: string; // „Der größte Posten sind …“
  loesung: string;
};

export const aufgaben: Aufgabe[] = [
  {
    id: "anrufe",
    name: "Standardanrufe annehmen",
    frage: "Wie viele Anrufe mit Standardfragen nimmt Ihr Büro pro Tag an?",
    hilfe: "Zum Beispiel „Wann kommt meine Lieferung?“ oder „Ist Herr Müller da?“",
    feldEinheit: "Anrufe pro Tag",
    einheit: "Tag",
    art: "vorgaenge",
    minutenJe: 3,
    max: 300,
    einzahl: "Anruf",
    mehrzahl: "Anrufe",
    posten: "die Standardanrufe",
    loesung: "Ein KI-Telefonassistent beantwortet Standardfragen und leitet den Rest an Ihr Team weiter.",
  },
  {
    id: "anfragen",
    name: "Anfragen bearbeiten",
    frage: "Wie viele Anfragen bearbeitet Ihr Büro pro Woche von Hand?",
    hilfe: "Per E-Mail oder Formular: lesen, abtippen, nachfragen. Ohne die Anrufe von oben.",
    feldEinheit: "Anfragen pro Woche",
    einheit: "Woche",
    art: "vorgaenge",
    minutenJe: 10,
    max: 500,
    einzahl: "Anfrage",
    mehrzahl: "Anfragen",
    posten: "die Anfragen",
    loesung: "Anfragen landen in einem System statt im Postfach. Die KI liest die Angaben aus, Ihr Team prüft.",
  },
  {
    id: "angebote",
    name: "Angebote schreiben und nachfassen",
    frage: "Wie viele Angebote schreiben Sie pro Woche?",
    hilfe: "Mit allem, was dazugehört: Vorlage kopieren, Preise heraussuchen, später nachfassen.",
    feldEinheit: "Angebote pro Woche",
    einheit: "Woche",
    art: "vorgaenge",
    minutenJe: 20,
    max: 200,
    einzahl: "Angebot",
    mehrzahl: "Angebote",
    posten: "die Angebote",
    loesung: "Angebote entstehen aus Vorlagen und Preisen im System, und das System erinnert Ihr Team ans Nachfassen.",
  },
  {
    id: "rechnungen",
    name: "Rechnungen schreiben",
    frage: "Wie viele Rechnungen schreiben Sie pro Monat von Hand?",
    hilfe: "Von Hand heißt: Positionen abtippen, PDF erstellen, verschicken.",
    feldEinheit: "Rechnungen pro Monat",
    einheit: "Monat",
    art: "vorgaenge",
    minutenJe: 5,
    max: 5000,
    einzahl: "Rechnung",
    mehrzahl: "Rechnungen",
    posten: "die Rechnungen",
    loesung: "Die Rechnung entsteht aus dem Auftrag, auch als E-Rechnung.",
  },
  {
    id: "doppelt",
    name: "Daten doppelt eintippen",
    frage: "Wie viele Minuten pro Tag tippt Ihr Team Daten doppelt ein?",
    hilfe: "Zum Beispiel vom Shop in die Warenwirtschaft oder aus der E-Mail in Excel. Alle zusammen, ohne das, was Sie oben schon eingetragen haben.",
    feldEinheit: "Minuten pro Tag",
    einheit: "Tag",
    art: "minuten",
    minutenJe: 1,
    max: 1200,
    einzahl: "Minute",
    mehrzahl: "Minuten",
    posten: "die doppelt eingetippten Daten",
    loesung: "Eine Schnittstelle gibt die Daten von einem Programm ans andere weiter.",
  },
];

export const satzFrage = {
  id: "stundensatz",
  frage: "Was kostet Sie eine Arbeitsstunde im Büro?",
  hilfe: "Lohn und Nebenkosten, grob geschätzt. 45 € ist ein Richtwert.",
  feldEinheit: "€ pro Stunde",
  vorgabe: STUNDENSATZ,
  min: 15,
  max: 150,
};

const STUNDEN_VOLLZEIT = ARBEITSTAGE * 8;
const PRO_JAHR: Record<Einheit, number> = { Tag: ARBEITSTAGE, Woche: ARBEITSWOCHEN, Monat: 12 };
const PRO: Record<Einheit, string> = { Tag: "pro Tag", Woche: "pro Woche", Monat: "pro Monat" };

const ganzzahl = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
const kommazahl = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
const zahl = (n: number) => ganzzahl.format(n);

/* Eingaben ------------------------------------------------------------------ */

/** null = leer gelassen; 0 = läuft automatisch oder kommt nicht vor */
export type Antworten = Record<string, number | null>;
export type Gelesen = { wert: number | null; fehler: string | null };

/** Nur ganze Zahlen, Tausenderpunkt und Leerzeichen erlaubt. Nichts wird still gekappt oder umgedeutet. */
export function lesen(text: string, grenzen: { min?: number; max: number; vorgabe?: number }): Gelesen {
  const t = text.replace(/[\s  ]+/g, " ").trim();
  if (t === "") return { wert: null, fehler: null };
  if (!/^(\d+|\d{1,3}([. ]\d{3})+)$/.test(t)) {
    return { wert: null, fehler: `Bitte eine ganze Zahl eintragen, zum Beispiel ${grenzen.vorgabe ?? 25}.` };
  }
  const wert = Number(t.replace(/[. ]/g, ""));
  const min = grenzen.min ?? 0;
  if (wert > grenzen.max || wert < min) {
    return {
      wert: null,
      fehler: min > 0 ? `Bitte einen Betrag zwischen ${min} und ${zahl(grenzen.max)} € eintragen.` : `Bitte eine Zahl bis ${zahl(grenzen.max)} eintragen.`,
    };
  }
  return { wert, fehler: null };
}

/* Rechnung ------------------------------------------------------------------ */

export const jahresStunden = (a: Aufgabe, menge: number) =>
  menge > 0 ? Math.max(1, Math.round((menge * a.minutenJe * PRO_JAHR[a.einheit]) / 60)) : 0;

export function rechnen(antworten: Antworten, stundensatz: number | null) {
  const satz = stundensatz ?? STUNDENSATZ;
  const posten = aufgaben
    .map((a) => ({ a, menge: antworten[a.id] ?? 0, stunden: jahresStunden(a, antworten[a.id] ?? 0) }))
    .filter((p) => p.menge > 0);
  const stunden = posten.reduce((n, p) => n + p.stunden, 0);
  const euro = runden(stunden * satz);
  return {
    satz,
    posten,
    stunden,
    euro,
    proWoche: stunden / ARBEITSWOCHEN,
    stellen: stunden / STUNDEN_VOLLZEIT,
    stufe: urteilStufe(euro),
    beantwortet: aufgaben.filter((a) => antworten[a.id] !== null && antworten[a.id] !== undefined).length,
  };
}
export type Ergebnis = ReturnType<typeof rechnen>;

/* Texte des Ergebnisses ------------------------------------------------------ */

/** „25 Anrufe pro Tag“, „1 Angebot pro Woche“ */
export const mengeText = (a: Aufgabe, menge: number) => `${zahl(menge)} ${menge === 1 ? a.einzahl : a.mehrzahl} ${PRO[a.einheit]}`;

export const euroText = (b: number) => (b < 100 ? "weniger als 100 €" : `rund ${zahl(b)} €`);

const wocheText = (e: Ergebnis) => {
  if (e.proWoche < 1) return "das ist weniger als eine Stunde pro Woche";
  const w = Math.round(e.proWoche);
  return w === 1 ? "das ist etwa eine Stunde pro Woche" : `das sind etwa ${zahl(w)} Stunden pro Woche`;
};

const stellenText = (e: Ergebnis) => {
  const s = kommazahl.format(e.stellen);
  return s === "1" ? "etwa eine Vollzeitstelle" : s === "0,5" ? "etwa eine halbe Vollzeitstelle" : `etwa ${s} Vollzeitstellen`;
};

const TITEL = [
  "Hier ist wenig zu holen.",
  "Ein einzelner Schritt kann sich lohnen.",
  "Ein Gespräch lohnt sich.",
  "Hier steckt viel Arbeitszeit drin.",
];

export function ergebnisText(e: Ergebnis) {
  if (e.stunden === 0) {
    return {
      titel: "Hier ist nichts zu holen.",
      zahlen: "Wo Sie etwas eingetragen haben, steht 0. Dann gibt es hier nichts zu rechnen.",
      rat: "Ein Gespräch brauchen Sie dafür nicht.",
      luecke: "",
      loesungen: [],
      knopf: false,
    };
  }
  const nachGroesse = [...e.posten].sort((x, y) => y.stunden - x.stunden);
  const groesster = nachGroesse[0];
  const mehrere = e.posten.length > 1;
  const postenSatz = mehrere ? `Der größte Posten sind ${groesster.a.posten} mit rund ${zahl(groesster.stunden)} Stunden im Jahr.` : "";
  const gespraech = "Im Erstgespräch klären wir, was davon eine Software übernehmen kann und was besser bei Ihrem Team bleibt.";
  const rat = [
    "Dafür lohnt sich in der Regel kein eigenes Projekt. Mein Rat: Lassen Sie es so, oder prüfen Sie, ob Ihre vorhandenen Programme Ihnen einen Teil davon schon abnehmen können. Ein Gespräch brauchen Sie dafür nicht.",
    ["Das ist kein Grund für ein großes Projekt.", postenSatz, mehrere ? "Dort würde ich zuerst hinschauen." : ""].filter(Boolean).join(" "),
    [postenSatz, gespraech].filter(Boolean).join(" "),
    [postenSatz, mehrere ? "Dort würde ich anfangen." : "", gespraech].filter(Boolean).join(" "),
  ][e.stufe];
  const stundenTeil = e.stunden === 1 ? "Rund eine Stunde im Jahr" : `Rund ${zahl(e.stunden)} Stunden im Jahr`;
  const stellenTeil = e.stellen >= 0.1 ? ` So viel wie ${stellenText(e)}.` : "";
  return {
    titel: TITEL[e.stufe],
    zahlen: `${stundenTeil}, ${wocheText(e)}. Bei ${e.satz} € pro Stunde kostet Sie das ${euroText(e.euro)} im Jahr.${e.stufe === 3 ? stellenTeil : ""}`,
    rat,
    luecke: e.beantwortet < aufgaben.length ? `Gerechnet mit ${e.beantwortet} von ${aufgaben.length} Aufgaben, die anderen haben Sie leer gelassen.` : "",
    // Höchstens zwei, und keine Lösung anbieten, wo sich kein Projekt lohnt
    loesungen: e.stufe > 0 ? nachGroesse.slice(0, 2).map((p) => ({ name: p.a.name, text: p.a.loesung })) : [],
    knopf: e.stufe > 0,
  };
}

export const HINWEIS =
  "Das ist Ihr Aufwand heute, keine versprochene Ersparnis. Ein Teil bleibt immer Handarbeit, und frei wird zuerst Zeit, nicht Geld.";

/* Übergabe an Statistik und Formular ----------------------------------------- */

/** Ereignis check_stand (CheckStand, website-dienst/API.md): immer alle fünf Aufgaben, auch ohne Ergebnis */
export function standFuerStatistik(antworten: Antworten, stundensatz: number | null, gezeigt: Ergebnis | null) {
  return {
    karten: aufgaben.map((a) => {
      const menge = antworten[a.id] ?? null;
      const vonHand = menge !== null && menge > 0;
      return {
        id: a.id,
        name: a.name,
        // 0 heißt „läuft automatisch oder kommt nicht vor“, der Dienst kennt dafür nur „digital“
        sortierung: menge === null ? null : vonHand ? "hand" : "digital",
        einheit: a.einheit,
        art: a.art,
        menge: vonHand ? menge : null,
        eingestellt: vonHand ? true : null,
        minutenJe: vonHand ? a.minutenJe : null,
        stunden: vonHand ? jahresStunden(a, menge) : null,
      };
    }),
    alleSortiert: aufgaben.every((a) => (antworten[a.id] ?? null) !== null),
    teamgroesse: null,
    teamGewaehlt: null,
    stundensatz: stundensatz ?? STUNDENSATZ,
    richtwerteGeaendert: false,
    durchrutscher: null,
    wuensche: [],
    ergebnis: gezeigt && gezeigt.stunden > 0 ? { stunden: gezeigt.stunden, euro: gezeigt.euro, umsatz: 0, urteil: gezeigt.stufe } : null,
  };
}

/** Ereignis check_fertig und Feld „check“ der Anfrage (CheckErgebnis); null, wenn nichts zusammenkommt */
export function ergebnisFuerAnfrage(e: Ergebnis) {
  if (e.stunden === 0) return null;
  return {
    punkte: e.posten.map((p) => p.a.name),
    minuten: Math.round((e.stunden * 60) / ARBEITSTAGE), // ganze Zahl, die Mails drucken sie so
    stunden: e.stunden,
    euro: e.euro,
    umsatz: 0,
    posten: e.posten.map((p) => ({ aufgabe: p.a.name, menge: p.menge, einheit: p.a.einheit, minutenJe: p.a.minutenJe, stunden: p.stunden })),
  };
}

/** Textblock für „Worum geht es?“. Erste Zeile fest, nur die letzte endet auf „Stunden im Jahr.“ (vorbelegen.ts) */
export function besprechenText(e: Ergebnis): string {
  const zeilen = ["Ergebnis aus dem Zeitfresser-Check:"];
  for (const p of e.posten) {
    zeilen.push(`- ${p.a.name}: ${mengeText(p.a, p.menge)}, rund ${zahl(p.stunden)} Std. im Jahr`);
  }
  if (e.beantwortet < aufgaben.length) zeilen.push(`Angaben zu ${e.beantwortet} von ${aufgaben.length} Aufgaben.`);
  zeilen.push(`Gegenwert: ${euroText(e.euro)} im Jahr bei ${e.satz} € pro Stunde.`);
  zeilen.push(`Zeitaufwand im Team: rund ${zahl(e.stunden)} Stunden im Jahr.`);
  return zeilen.join("\n");
}
