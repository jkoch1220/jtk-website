/* Vorbelegen von „Worum geht es?“ (Buchung in termin.ts, Anfrage in anfrage.ts) ----------------------------
   Der Zeitfresser-Check schickt seinen Textblock über das window-Ereignis „anfrage:vorbelegen“ (detail: string).
   Ein neuer Block ersetzt den alten, alles andere im Feld bleibt stehen. Gesetzt wird nur .value, nie ein
   input-Ereignis: Sonst zählte die Statistik ein begonnenes Formular, das es nicht gibt. */

// Nur die letzte Zeile des Blocks endet auf „Stunden im Jahr.“
const MUSTER = /Ergebnis aus dem Zeitfresser-Check:[\s\S]*?Stunden im Jahr\.\n*/u;

/** Neuer Block oben, der alte fällt weg, Eigenes des Besuchers bleibt darunter */
export function blockEinsetzen(bisher: string, block: string): string {
  const rest = bisher.replace(MUSTER, "").trim();
  return rest ? `${block}\n\n${rest}` : block;
}
