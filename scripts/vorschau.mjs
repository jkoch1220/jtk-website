// Baut das Vorschaubild src/assets/vorschau.png (1200 × 630, Palette-PNG) mit Chrome ohne Fenster und der Mona Sans.
// node scripts/vorschau.mjs . src/assets/vorschau.png   Braucht Google Chrome und sharp (kommt mit Astro).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [repo, ziel] = [resolve(process.argv[2]), resolve(process.argv[3])];
const sharp = createRequire(join(repo, "package.json"))("sharp");
const schrift = readFileSync(join(repo, "node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2")).toString("base64");
const FLAECHE = "#f4f5f8", TEXT = "#15151c", AKZENT = "#252470";

const html = `<!doctype html><html lang="de"><meta charset="utf-8"><style>
@font-face { font-family: MS; src: url(data:font/woff2;base64,${schrift}) format("woff2"); font-weight: 200 900; }
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; background: ${FLAECHE}; overflow: hidden; }
body { display: grid; place-content: center; text-align: center; font-family: MS; color: ${TEXT}; }
.marke { font-size: 66px; font-weight: 600; letter-spacing: -0.02em; color: ${AKZENT}; line-height: 1.1; }
.satz { margin-top: 26px; font-size: 42px; font-weight: 400; line-height: 1.3; letter-spacing: -0.005em; }
.ort { margin-top: 34px; font-size: 26px; font-weight: 400; color: ${TEXT}; opacity: .7; }
</style><div><p class="marke">JTK Consulting</p><p class="satz">Wachsen Sie, ohne dass<br>Ihr Büro mitwachsen muss.</p><p class="ort">IT-Beratung in Düsseldorf und NRW</p></div></html>`;

const ordner = mkdtempSync(join(tmpdir(), "vorschau-"));
writeFileSync(join(ordner, "seite.html"), html);
execFileSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,630",
  `--user-data-dir=${join(ordner, "profil")}`, `--screenshot=${join(ordner, "roh.png")}`, `file://${join(ordner, "seite.html")}`,
], { stdio: "ignore" });
await sharp(join(ordner, "roh.png")).extract({ left: 0, top: 0, width: 1200, height: 630 }).removeAlpha().png({ palette: true, colours: 64, compressionLevel: 9 }).toFile(ziel);
const m = await sharp(ziel).metadata();
console.log(`${m.width} × ${m.height}, ${(statSync(ziel).size / 1024).toFixed(1)} KB`);
rmSync(ordner, { recursive: true, force: true });
