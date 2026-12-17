// Richtwerte des Zeitfresser-Checks (/zeitfresser-check/, data/zeitfresser-check.ts). Der Website-Dienst rechnet mit
// eigenen Kopien derselben Werte. Bei Änderungen dort mitziehen, sonst passen Statistik und Seite nicht zusammen.

export const STUNDENSATZ = 45;
export const ARBEITSTAGE = 220;
export const ARBEITSWOCHEN = ARBEITSTAGE / 5;
// Ab diesen Kosten im Jahr wird das Urteil eine Stufe dringender
export const URTEIL_GRENZEN = [5000, 15000, 40000] as const;

/** Auf 100 € gerundet, ab 10.000 € auf 1.000 €, alles andere wäre Scheingenauigkeit */
export function runden(betrag: number): number {
  const schritt = betrag >= 10000 ? 1000 : 100;
  return Math.round(betrag / schritt) * schritt;
}

/** Stufe 0 bis 3 aus den gerundeten Kosten im Jahr */
export function urteilStufe(euroProJahr: number): number {
  return URTEIL_GRENZEN.filter((grenze) => euroProJahr >= grenze).length;
}
