// Sperrliste: Wörter, die nirgends auf der Website stehen dürfen. Geprüft wird nach dem Bauen alles, was in dist/
// liegt: Text, Attribute, strukturierte Daten und Kopfangaben jeder Seite, dazu Skripte, Styles, XML, TXT, SVG und
// alle Dateinamen. Ein Treffer bricht den Bau ab, deploy.sh lädt dann nichts hoch.
//
// Die Wörter selbst stehen bewusst nicht im öffentlichen Repo, sondern in ~/.config/jtk-website/sperrliste.json
// (Feld „woerter“ oder eine Liste; anderer Ort über JTK_SPERRLISTE). Fehlt die Datei, bricht der Bau ab;
// JTK_OHNE_SPERRLISTE=1 baut ohne sie. Meldungen nennen nur „Wort Nr. N“, nie das Wort: Bauprotokolle landen auch
// anderswo.
import { readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

// Öffentliche Regeln: stehen offen hier, gelten nur für den Text der Seiten, nicht für Skripte.
// seiten: Anfang des Pfads in dist/, ohne Angabe gilt die Regel überall.
const REGELN = [
  { wort: "Koch Consulting" },
  { wort: "E-Rechnung", seiten: "projekte/tennismehl" },
  { wort: "ZUGFeRD", seiten: "projekte/tennismehl" },
];

const TEXTDATEI = /\.(html|js|mjs|css|json|xml|txt|svg|webmanifest|map)$/i;

function listeLesen() {
  if (process.env.JTK_OHNE_SPERRLISTE) return [];
  const pfad = process.env.JTK_SPERRLISTE || join(homedir(), ".config", "jtk-website", "sperrliste.json");
  let woerter;
  try {
    const daten = JSON.parse(readFileSync(pfad, "utf8"));
    woerter = Array.isArray(daten) ? daten : daten?.woerter;
  } catch {}
  if (!Array.isArray(woerter) || woerter.length === 0) {
    throw new Error(
      "Die Sperrliste fehlt oder ist leer: ~/.config/jtk-website/sperrliste.json (oder Pfad in JTK_SPERRLISTE). Ohne sie bauen nur mit JTK_OHNE_SPERRLISTE=1.",
    );
  }
  return woerter.map(String);
}

/* Vergleich: NFC und klein, ohne weiche Trennzeichen und Nullbreitenzeichen, jeder Leerraum als ein Leerzeichen,
   Trenn- und Gedankenstriche als einfacher Bindestrich */
const vergleichbar = (s) =>
  s
    .normalize("NFC")
    .replace(/[\u00ad\u200b-\u200d\u2060\ufeff]/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase();
const umschrift = (s) => s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const alsMuster = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Ein Eintrag mit mindestens vier Buchstaben am Stück ist eindeutig: Er wird überall gesucht, auch in Skripten,
// Styles, Klassen und Adressen, und zählt schon am Wortanfang. Kürzere und reine Zahlen („NN %“) stünden dort früher
// oder später zufällig (Namen im verkleinerten Skript, Prozentwerte im CSS, Prüfsummen in Dateinamen); sie zählen nur
// als ganzes Wort und nur in dem, was Menschen lesen.
const eindeutig = (w) => /\p{L}{4}/u.test(w);

// Wie geschrieben, in Umschrift, bei mehreren Wörtern auch mit Bindestrich und zusammengeschrieben
function muster(eintrag) {
  const formen = new Set([vergleichbar(eintrag).trim(), umschrift(vergleichbar(eintrag).trim())]);
  for (const f of [...formen]) if (f.includes(" ")) formen.add(f.replace(/ /g, "-")).add(f.replace(/ /g, ""));
  const ende = eindeutig(eintrag) ? "" : "(?![\\p{L}\\p{N}])";
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...formen].map(alsMuster).join("|")})${ende}`, "gu");
}

const zeichen = (nr, roh) => (nr > 0 && nr <= 0x10ffff ? String.fromCodePoint(nr) : roh);
const BENANNT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", shy: "", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß" };
const ohneHtmlCodes = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => zeichen(parseInt(h, 16), m))
    .replace(/&#(\d+);/g, (m, d) => zeichen(Number(d), m))
    .replace(/&([a-z]+);/gi, (m, n) => BENANNT[n] ?? m);
// Skripte können Umlaute als \xfc oder \u00fc tragen, Adressen als %C3%BC
const ohneSkriptCodes = (s) =>
  s.replace(/\\x([0-9a-f]{2})|\\u([0-9a-f]{4})|\\u\{([0-9a-f]+)\}/gi, (m, a, b, c) => zeichen(parseInt(a ?? b ?? c, 16), m));
const ohneProzent = (s) =>
  s.replace(/(?:%[0-9a-f]{2})+/gi, (m) => {
    try {
      return decodeURIComponent(m);
    } catch {
      return m;
    }
  });

const GELESEN = /\s(?:alt|title|aria-[a-z]+|content|placeholder|value|label|summary)\s*=\s*("[^"]*"|'[^']*')/gi;

/** Was Menschen lesen: Text ohne Tags (einmal getrennt, einmal verbunden), beschreibende Attribute, JSON-LD */
function gelesen(datei, inhalt) {
  if (!/\.html$/i.test(datei)) return /\.(?:txt|xml|json|webmanifest)$/i.test(datei) ? [inhalt] : [];
  const daten = [...inhalt.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => ohneSkriptCodes(m[1]));
  const ohneCode = inhalt.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
  const attribute = [...ohneCode.matchAll(GELESEN)].map((m) => m[1].slice(1, -1)).join(" | ");
  return [ohneCode.replace(/<[^>]*>/g, " "), ohneCode.replace(/<[^>]*>/g, ""), attribute, ...daten].map(ohneHtmlCodes);
}

/** Prüft einen fertigen Ordner; meldungen ist leer, wenn alles in Ordnung ist */
export async function ordnerPruefen(ordner, woerter) {
  const geheim = woerter.map((w, i) => ({ name: `Wort Nr. ${i + 1}`, m: muster(w), ueberall: eindeutig(w) }));
  const regeln = REGELN.map((r) => ({ name: `„${r.wort}“`, m: muster(r.wort), seiten: r.seiten ?? "" }));
  const zahl = (texte, m) => Math.max(0, ...texte.map((t) => t.match(m)?.length ?? 0));
  const dateien = (await readdir(ordner, { recursive: true, withFileTypes: true }))
    .filter((d) => d.isFile())
    .map((d) => relative(ordner, join(d.parentPath, d.name)).split(sep).join("/"))
    .sort();
  const meldungen = [];
  for (const datei of dateien) {
    const name = vergleichbar(datei);
    const imNamen = geheim.filter((g) => g.ueberall && zahl([name, umschrift(name)], g.m));
    // Auch der Dateiname in der Meldung darf kein Wort verraten
    const wo = imNamen.length ? `${datei.split("/").slice(0, -1).join("/")}/(Name verdeckt)` : datei;
    for (const g of imNamen) meldungen.push(`${wo}: ${g.name} im Dateinamen`);
    if (!TEXTDATEI.test(datei)) continue;
    const inhalt = await readFile(join(ordner, datei), "utf8");
    const mitUmschrift = (texte) => texte.map(vergleichbar).flatMap((t) => [t, umschrift(t)]);
    const lesbar = mitUmschrift(gelesen(datei, inhalt));
    const alles = [...lesbar, ...mitUmschrift([ohneProzent(ohneHtmlCodes(ohneSkriptCodes(inhalt)))])];
    for (const g of geheim) {
      const n = zahl(g.ueberall ? alles : lesbar, g.m);
      if (n) meldungen.push(`${wo}: ${g.name}, ${n}-mal`);
    }
    if (!datei.endsWith(".html")) continue;
    for (const r of regeln) if (datei.startsWith(r.seiten) && zahl(lesbar, r.m)) meldungen.push(`${wo}: ${r.name}`);
  }
  return { meldungen, dateien: dateien.length };
}

export function sperrliste() {
  let woerter = [];
  return {
    name: "sperrliste",
    hooks: {
      // Schon vor dem Bauen lesen: Fehlt die Liste, soll nicht erst alles gebaut werden
      "astro:build:start": () => {
        woerter = listeLesen();
      },
      "astro:build:done": async ({ dir, logger }) => {
        const { meldungen, dateien } = await ordnerPruefen(fileURLToPath(dir), woerter);
        if (meldungen.length) throw new Error(`Gesperrte Wörter in der gebauten Seite:\n- ${meldungen.join("\n- ")}`);
        logger.info(`${dateien} Dateien geprüft, keine gesperrten Wörter`);
      },
    },
  };
}
