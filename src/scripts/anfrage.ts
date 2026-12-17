/* Anfrageformular und Kopier-Knöpfe im Kontakt (components/Anfrage.astro). Die Buchung steht in termin.ts.
   Nichts wird im Browser gespeichert; gemeldet werden nur Schritte und Feldnamen, nie Eingaben. */
import { aufrufId, checkErgebnis, seitenStart, type CheckErgebnis } from "./tracking";
import { nutzung } from "./nutzung";
import { turnstileToken, turnstileVorbereiten, turnstileZuruecksetzen } from "./turnstile";
import { blockEinsetzen } from "./vorbelegen";

async function kopieren(text: string, ausweich?: HTMLTextAreaElement | null): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (ausweich) {
      ausweich.value = text;
      ausweich.hidden = false;
      ausweich.focus();
      ausweich.select();
    }
    return false;
  }
}

function rueckmeldung(knopf: HTMLButtonElement, text: string): void {
  const vorher = knopf.dataset.text ?? knopf.textContent ?? "";
  knopf.dataset.text = vorher;
  knopf.textContent = text;
  window.setTimeout(() => {
    knopf.textContent = vorher;
  }, 2200);
}

function anfrageEinrichten(): void {
  // Etwas mehr als die Mindestdauer im Server (3000 ms, Website-Dienst /api/anfrage)
  const MINDESTDAUER_MS = 3200;
  // Der Dienst prüft Turnstile mit bis zu 8 s; wer länger wartet, hängt sonst ewig bei „Wird gesendet …“
  const SENDEN_ZEITLIMIT_MS = 15_000;
  // Wie der Server: keine Zeichen, die in mailto-Links oder Kopfzeilen etwas bedeuten
  const emailMuster = /^[\p{L}\p{N}._+'-]+@(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[\p{L}\p{N}-]{2,}$/u;
  // Felder, wie sie in der Statistik heißen (nutzung.ts); der Honigtopf „website“ fehlt bewusst
  const FELDNAMEN: Record<string, string> = { name: "Name", firma: "Firma", email: "E-Mail", telefon: "Telefon", nachricht: "Nachricht" };

  const formular = document.querySelector<HTMLFormElement>("[data-anfrage]");
  if (!formular) return;

  const email = formular.dataset.email ?? "";
  const betreff = formular.dataset.betreff ?? "";
  const ziel = formular.dataset.ziel ?? "";
  const status = document.querySelector<HTMLElement>("[data-anfrage-status]");
  const danke = document.querySelector<HTMLElement>("[data-anfrage-danke]");
  const kopierKnopf = formular.querySelector<HTMLButtonElement>("[data-anfrage-kopieren]");
  const textfeld = formular.querySelector<HTMLTextAreaElement>("[data-anfrage-text]");

  const feld = (name: string) => formular.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
  const name = feld("name");
  const firma = feld("firma");
  const mail = feld("email");
  const telefon = feld("telefon");
  const nachricht = feld("nachricht");
  const honig = feld("website");
  turnstileVorbereiten(formular);

  const statusSetzen = (text: string) => {
    if (status) status.textContent = text;
  };

  const text = () => {
    const zeilen = [
      "Guten Tag Herr Koch,",
      "",
      nachricht.value.trim() || "ich interessiere mich für ein Erstgespräch.",
      "",
      "Viele Grüße",
      name.value.trim(),
    ];
    if (firma.value.trim()) zeilen.push(firma.value.trim());
    if (telefon.value.trim()) zeilen.push(`Telefon: ${telefon.value.trim()}`);
    if (mail.value.trim()) zeilen.push(mail.value.trim());
    return zeilen.join("\n");
  };

  const pruefen = (): HTMLElement | null => {
    [name, mail].forEach((f) => f.removeAttribute("aria-invalid"));
    if (!name.value.trim()) {
      name.setAttribute("aria-invalid", "true");
      statusSetzen("Bitte tragen Sie Ihren Namen ein.");
      return name;
    }
    if (!emailMuster.test(mail.value.trim())) {
      mail.setAttribute("aria-invalid", "true");
      statusSetzen("Bitte prüfen Sie Ihre E-Mail-Adresse.");
      return mail;
    }
    return null;
  };

  const erfolg = () => {
    formular.hidden = true;
    if (danke) {
      danke.hidden = false;
      danke.focus();
    }
    statusSetzen("Gesendet");
  };

  // Strukturiertes Ergebnis des Checks; zusätzlich zum Text in der Nachricht, für die Auswertung
  let checkUebernommen: CheckErgebnis | null = null;
  let sendetGerade = false;

  const senden = async () => {
    const umDirekt = `Bitte schreiben Sie direkt an ${email}.`;
    statusSetzen("Wird gesendet …");
    sendetGerade = true;
    let turnstile = "";
    const abbruch = new AbortController();
    let zeitgeber = 0;
    try {
      // Der Server verwirft Anfragen, die schneller als 3 s nach dem Laden kommen (Spam-Schutz).
      // Mit wiederhergestellten oder automatisch ausgefüllten Feldern schaffen das auch Menschen,
      // deshalb hier kurz warten statt still zu verlieren.
      const wartezeit = MINDESTDAUER_MS - (Date.now() - seitenStart);
      if (wartezeit > 0) await new Promise((fertig) => window.setTimeout(fertig, wartezeit));

      turnstile = await turnstileToken(formular);
      zeitgeber = window.setTimeout(() => abbruch.abort(), SENDEN_ZEITLIMIT_MS);
      const antwort = await fetch(ziel, {
        method: "POST",
        signal: abbruch.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.value.trim(),
          firma: firma.value.trim(),
          email: mail.value.trim(),
          telefon: telefon.value.trim(),
          nachricht: nachricht.value.trim(),
          // Ohne Query und Hash: Kampagnenparameter machen die Adresse sonst beliebig lang
          seite: window.location.origin + window.location.pathname,
          website: honig.value,
          check: checkErgebnis() ?? checkUebernommen,
          aufruf: aufrufId(),
          dauer: Date.now() - seitenStart,
          turnstile,
        }),
      });
      if (antwort.ok) {
        nutzung("Anfrage", "gesendet");
        erfolg();
        return;
      }
      const daten = (await antwort.json().catch(() => null)) as { fehler?: string } | null;
      const meldung = typeof daten?.fehler === "string" ? daten.fehler.trim() : "";
      nutzung("Anfrage", `vom Dienst abgelehnt (${antwort.status})`, { detail: meldung.slice(0, 80) });
      if (antwort.status === 429) {
        statusSetzen(`${meldung || "Gerade kommen zu viele Anfragen an."} ${umDirekt}`);
      } else if (antwort.status === 400 && meldung) {
        statusSetzen(`${meldung} Sonst erreichen Sie mich direkt unter ${email}.`);
      } else {
        statusSetzen(`Senden hat nicht geklappt. ${umDirekt}`);
      }
    } catch {
      nutzung("Anfrage", abbruch.signal.aborted ? "Zeitlimit beim Senden" : "Verbindung gescheitert");
      statusSetzen(`Senden hat nicht geklappt, vielleicht ist die Verbindung weg. ${umDirekt}`);
    } finally {
      window.clearTimeout(zeitgeber);
      // Ein Token gilt nur einmal, auch wenn das Senden scheitert oder die Verbindung abreißt
      if (turnstile) turnstileZuruecksetzen(formular);
      sendetGerade = false;
    }
  };

  formular.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sendetGerade) return;
    // Der Name des Schritts steht auch im Dienst (ANFRAGE_ABSENDEN in statistik.ts)
    nutzung("Anfrage", "Absenden geklickt");
    const fehler = pruefen();
    if (fehler) {
      nutzung("Anfrage", `Hinweis: ${fehler === name ? "Name" : "E-Mail"} fehlt oder stimmt nicht`);
      fehler.focus();
      return;
    }

    // Spam-Schutz: Dieses Feld füllen nur Programme aus
    if (honig.value) {
      erfolg();
      return;
    }

    if (ziel) {
      await senden();
      return;
    }

    nutzung("Anfrage", "E-Mail-Programm geöffnet");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(text())}`;
    statusSetzen("Ihr E-Mail-Programm sollte sich jetzt öffnen. Falls nicht: Text kopieren.");
  });

  // Je Feld einmal „begonnen“ (nur der Name des Felds, nie der Inhalt): Wo hören Besucher auf?
  const begonnen = new Set<string>();
  formular.addEventListener("input", (event) => {
    const element = event.target as HTMLElement;
    if (element.getAttribute("aria-invalid") === "true") element.removeAttribute("aria-invalid");
    const feldName = (element as HTMLInputElement).name;
    if (!feldName || !FELDNAMEN[feldName] || begonnen.has(feldName)) return;
    begonnen.add(feldName);
    nutzung("Anfrage", `Feld „${FELDNAMEN[feldName]}“ begonnen`);
  });

  kopierKnopf?.addEventListener("click", async () => {
    nutzung("Anfrage", "Text kopiert");
    const ok = await kopieren(text(), textfeld);
    rueckmeldung(kopierKnopf, ok ? "Kopiert" : "Text unten markiert");
    statusSetzen(ok ? `Text kopiert. Bitte an ${email} schicken.` : "Text markiert. Bitte kopieren und per E-Mail schicken.");
  });

  // Ergebnis aus dem Zeitfresser-Check übernehmen (vorbelegen.ts): Ein neuer Block ersetzt den alten, Eigenes bleibt
  window.addEventListener("anfrage:vorbelegen", (event) => {
    const block = (event as CustomEvent<string>).detail;
    if (typeof block !== "string" || !block) return;
    checkUebernommen = checkErgebnis() ?? checkUebernommen;
    nachricht.value = blockEinsetzen(nachricht.value, block);
    statusSetzen("Ergebnis aus dem Check übernommen");
    nutzung("Anfrage", "aus dem Check vorbelegt");
    document.querySelector("#kontakt")?.scrollIntoView();
    if (!formular.hidden) name.focus({ preventScroll: true });
  });
}

function kopierKnoepfeEinrichten(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-kopiere]").forEach((knopf) => {
    knopf.addEventListener("click", async () => {
      // Nur dass kopiert wurde, nie was (die Adresse steht ohnehin auf der Seite)
      nutzung("Kontakt", `„${knopf.textContent?.trim() ?? "Kopieren"}“ geklickt`);
      const ok = await kopieren(knopf.dataset.kopiere ?? "");
      rueckmeldung(knopf, ok ? "Kopiert" : "Bitte markieren und kopieren");
    });
  });
}

anfrageEinrichten();
kopierKnoepfeEinrichten();
