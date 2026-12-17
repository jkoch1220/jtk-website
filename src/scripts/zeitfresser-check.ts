/* Zeitfresser-Check: liest die sechs Felder, zeigt das Ergebnis und übergibt es. Rechnung und Texte stehen in
   data/zeitfresser-check.ts. Schnittstelle nach außen: form[data-check] mit data-angaben und data-ergebnis (JSON,
   gelesen von tracking.ts und seite.ts) und das window-Ereignis „anfrage:vorbelegen“ (vorbelegen.ts). */
import { nutzung } from "./nutzung";
import {
  aufgaben,
  besprechenText,
  ergebnisFuerAnfrage,
  ergebnisText,
  lesen,
  mengeText,
  rechnen,
  satzFrage,
  standFuerStatistik,
  type Antworten,
  type Ergebnis,
} from "../data/zeitfresser-check";

const formular = document.querySelector<HTMLFormElement>("form[data-check]");
const ausgabe = document.querySelector<HTMLElement>("[data-check-ergebnis]");

if (formular && ausgabe) {
  const feld = (id: string) => document.getElementById(`check-${id}`) as HTMLInputElement;
  const teil = (name: string) => ausgabe.querySelector<HTMLElement>(`[data-teil="${name}"]`)!;
  const meldung = formular.querySelector<HTMLElement>("[data-check-meldung]")!;
  const fragen = [...aufgaben, satzFrage];
  // Genau das, was auf der Seite steht, geht an Formular und Statistik, nie ein anderer Stand
  let gezeigt: Ergebnis | null = null;

  const eingaben = () => {
    const antworten: Antworten = {};
    const fehler = new Map<string, string>();
    for (const f of fragen) {
      const g = lesen(feld(f.id).value, f);
      antworten[f.id] = g.wert;
      if (g.fehler) fehler.set(f.id, g.fehler);
    }
    const beantwortet = aufgaben.some((a) => antworten[a.id] !== null);
    return { antworten, satz: antworten[satzFrage.id], fehler, beantwortet };
  };
  type Eingaben = ReturnType<typeof eingaben>;

  const fehlerZeigen = (e: Eingaben, nur?: string) => {
    for (const f of fragen) {
      if (nur && f.id !== nur) continue;
      const text = e.fehler.get(f.id) ?? "";
      const p = document.getElementById(`check-${f.id}-fehler`)!;
      p.textContent = text;
      p.hidden = !text;
      if (text) feld(f.id).setAttribute("aria-invalid", "true");
      else feld(f.id).removeAttribute("aria-invalid");
    }
  };

  const zeigen = (e: Ergebnis) => {
    const t = ergebnisText(e);
    teil("titel").textContent = t.titel;
    teil("zahlen").textContent = t.zahlen;
    teil("rat").textContent = t.rat;
    teil("luecke").textContent = t.luecke;
    teil("luecke").hidden = !t.luecke;
    teil("posten").replaceChildren(
      ...e.posten.map((p) => {
        const zeile = document.createElement("tr");
        for (const text of [p.a.name, mengeText(p.a, p.menge), p.stunden.toLocaleString("de-DE")]) {
          const zelle = document.createElement(zeile.children.length ? "td" : "th");
          if (!zeile.children.length) zelle.setAttribute("scope", "row");
          zelle.textContent = text;
          zeile.append(zelle);
        }
        return zeile;
      }),
    );
    teil("tabelle").hidden = e.posten.length === 0;
    teil("loesungen").hidden = t.loesungen.length === 0;
    teil("loesungsliste").replaceChildren(
      ...t.loesungen.map((l) => {
        const punkt = document.createElement("li");
        const name = document.createElement("strong");
        name.textContent = `${l.name}: `;
        punkt.append(name, l.text);
        return punkt;
      }),
    );
    teil("gespraech").hidden = !t.knopf;
    teil("ohne").hidden = t.knopf;
    ausgabe.hidden = false;
  };

  // Schnittstelle zu tracking.ts und seite.ts: data-angaben immer, data-ergebnis nur mit gezeigtem Ergebnis
  const uebergeben = (e: Eingaben) => {
    formular.dataset.angaben = JSON.stringify(standFuerStatistik(e.antworten, e.satz, gezeigt));
    const fertig = gezeigt ? ergebnisFuerAnfrage(gezeigt) : null;
    if (fertig) formular.dataset.ergebnis = JSON.stringify(fertig);
    else delete formular.dataset.ergebnis;
  };

  formular.addEventListener("change", (event) => {
    const e = eingaben();
    if (event.target instanceof HTMLInputElement) fehlerZeigen(e, event.target.id.replace("check-", ""));
    // Steht schon ein Ergebnis da, rechnet es mit; bei einer falschen Eingabe bleibt das letzte gültige stehen
    if (gezeigt && e.fehler.size === 0 && e.beantwortet) {
      const vorher = gezeigt;
      gezeigt = rechnen(e.antworten, e.satz);
      zeigen(gezeigt);
      if (gezeigt.stunden !== vorher.stunden || gezeigt.euro !== vorher.euro) {
        teil("ansage").textContent = `Neu gerechnet: rund ${gezeigt.stunden.toLocaleString("de-DE")} Stunden im Jahr.`;
      }
    }
    uebergeben(e);
  });

  formular.addEventListener("submit", (event) => {
    event.preventDefault();
    const e = eingaben();
    fehlerZeigen(e);
    meldung.textContent = e.fehler.size === 0 && !e.beantwortet ? "Bitte beantworten Sie mindestens eine der ersten fünf Fragen." : "";
    if (e.fehler.size > 0 || !e.beantwortet) {
      feld(fragen.find((f) => e.fehler.has(f.id))?.id ?? aufgaben[0].id).focus();
      return;
    }
    gezeigt = rechnen(e.antworten, e.satz);
    zeigen(gezeigt);
    uebergeben(e);
    // tracking.ts sendet nur nach einem change: ohne dieses Ereignis ginge check_fertig verloren, wenn der
    // Klick später als 1,5 s nach der letzten Eingabe kommt
    formular.dispatchEvent(new Event("change", { bubbles: true }));
    nutzung("Check", "Ergebnis angezeigt", { wert: gezeigt.stunden, detail: `Stufe ${gezeigt.stufe}` });
    teil("titel").focus();
  });

  // Gleicher Name wie bisher, damit die Zeile in der Statistik weiterläuft
  const rechnung = document.querySelector<HTMLDetailsElement>("details[data-check-rechnung]");
  rechnung?.addEventListener("toggle", () => {
    if (rechnung.open) nutzung("Check", "Richtwerte geöffnet");
  });

  ausgabe.querySelector("[data-check-besprechen]")?.addEventListener("click", () => {
    if (gezeigt) window.dispatchEvent(new CustomEvent<string>("anfrage:vorbelegen", { detail: besprechenText(gezeigt) }));
  });
}
