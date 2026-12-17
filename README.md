# JTK Consulting – Website

Website für jtkconsulting.de: ein ruhiger Auftritt als IT-Berater für Betriebe mit 10 bis 200 Mitarbeitern
(Umbau Dezember 2026). Gebaut mit Astro 7, ohne Laufzeit-Bibliotheken. Die Schrift (Mona Sans, eine Datei für
beide Schnitte) liegt auf dem eigenen Server, es werden keine Google-Dienste geladen.

Seiten: Startseite (`/`), drei Projektseiten (`/projekte/…/`), `/zeitfresser-check/`, Impressum, Datenschutz,
`/danke/` und die 404. Vor jedem Bau prüft `scripts/sperrliste.mjs` die fertige Seite gegen die Sperrliste in
`~/.config/jtk-website/sperrliste.json` (ohne Liste kein Bau).

## Lokal starten

```sh
npm install
npm run dev
```

Dann im Browser: http://localhost:4321

## Bauen

```sh
npm run build
```

Das Ergebnis liegt in `dist/`: reine statische Dateien, kein Node-Server nötig.

## Auf den VPS bringen

1. Bei GoDaddy unter DNS die A-Records für `@` durch einen einzigen A-Record mit der IP des VPS ersetzen.
   `www` zeigt per CNAME schon auf `@`.
2. Beim ersten Mal und nach jeder Änderung an `deploy/Caddyfile`: `npm run einrichten`. Das Skript installiert
   Caddy auf dem VPS, legt den Ordner an, spielt `deploy/Caddyfile` als komplette `/etc/caddy/Caddyfile` ein
   (HTTPS kommt automatisch) und lädt die Seite hoch. `deploy/Caddyfile` ist die einzige Quelle, auch für
   `app.koch.consulting`: Blöcke, die nur auf dem Server stehen, vorher dorthin übernehmen. Bedient die Datei auf dem
   Server Namen, Ports oder Blöcke ohne Namen, die `deploy/Caddyfile` nicht kennt, bricht das Skript ab, ohne etwas zu
   ändern (bewusst ersetzen: `CADDY_ERSETZEN=1 npm run einrichten`); geprüft wird Caddys eigene Lesart der Datei,
   samt `import`. Nur die unveränderte Standarddatei aus dem Caddy-Paket ersetzt es ohne Prüfung. Ebenso bei belegtem Port 80/443, bei Caddy älter als 2.11.7 (unter 2.11.8 gibt es einen Hinweis) und wenn `caddy validate` die Datei ablehnt. Die alte Datei sichert
   es als `/etc/caddy/Caddyfile.vorher`; nimmt Caddy die neue beim Neuladen nicht an, kommt sie zurück. Außerdem
   begrenzt es das System-Journal (Caddys Fehlermeldungen mit IP-Adressen) auf 7 Tage und gibt bei aktivem ufw
   80/tcp, 443/tcp und 443/udp (HTTP/3) frei.
3. Bei jeder Änderung danach: `npm run deploy`. Vor dem Hochladen prüft das Skript, ob der Server `/api/anfrage`
   und `/api/e` weiterleitet und der Website-Dienst antwortet; sonst bricht es ab, weil das Formular ins Leere ginge.
   Übergangsweise ohne Dienst: `PUBLIC_ANFRAGE_URL= npm run deploy` (Formular öffnet das E-Mail-Programm).

## Server härten

`deploy/haerten.sh` ist Stufe 1 der Server-Härtung: SSH nur noch per Schlüssel (root bleibt mit Schlüssel erlaubt,
weil alle Deploy-Skripte als root laufen), höchstens 3 Versuche je Verbindung, automatische Sicherheitsupdates,
fail2ban für SSH und die Firewall ufw (eingehend nur SSH, 80/tcp, 443/tcp und 443/udp). Es läuft auf dem Server, nicht
hier, und ändert nichts, wenn root keinen Schlüssel hinterlegt hat oder die Sitzung, in der es läuft, laut Journal
per Passwort kam; es zeigt die hinterlegten Schlüssel und den der Sitzung. Greift die Härtung danach nicht (ein früher
gelesener Eintrag in der sshd-Konfiguration gewinnt), endet es mit einer Warnung und Fehlercode statt mit „Fertig“.
Mehrfach ausführen schadet nicht.

Wann: einmal jetzt, danach nur nach einem Neuaufsetzen des VPS. Wie:

1. Eine SSH-Sitzung zum Server öffnen und offen lassen (Rückweg, falls etwas schiefgeht). In einem zweiten Terminal
   prüfen, dass der Schlüssel allein genügt: `ssh -o PreferredAuthentications=publickey root@<VPS> true` muss ohne
   Passwortfrage durchlaufen. Sonst erst den Schlüssel hinterlegen; nach der Härtung gäbe es kein Passwort mehr.
2. In einem zweiten Terminal im Projektordner, Adresse wie `SERVER` in `deploy/deploy.sh`:
   `ssh root@<VPS> 'sh -s' < deploy/haerten.sh`
3. In einem dritten Terminal prüfen: `ssh root@<VPS> true` klappt per Schlüssel,
   `ssh -o PubkeyAuthentication=no root@<VPS>` endet mit „Permission denied (publickey)“. Erst dann die Sitzung aus
   Schritt 1 schließen.
4. `curl -sI https://jtkconsulting.de` liefert 200; im Portal prüfen, dass der Website-Dienst
   weiter nach außen kommt (Google, Anthropic).

Gut zu wissen: Mit vielen Schlüsseln im ssh-agent zählt jeder angebotene Schlüssel als Versuch; deshalb in
`~/.ssh/config` für den VPS `IdentityFile` und `IdentitiesOnly yes` setzen. Der `Host`-Eintrag muss dabei die Adresse
treffen, die die Skripte aufrufen (`SERVER`, also die IP), nicht nur einen Alias: `Host vps <VPS>` statt `Host vps`.
Sonst bietet ssh beim Deploy die Schlüssel aus dem Agent und die Standarddateien an; nach der Härtung kommt dann statt
der Passwortfrage „Permission denied (publickey)“, jede Verbindung zählt bei fail2ban als Fehlversuch, und ein Deploy
öffnet mehrere. Sperrt fail2ban die eigene Adresse (5
Fehlversuche in 10 Minuten, eine Stunde lang), hilft die Konsole im Hostinger-Panel:
`fail2ban-client set sshd unbanip <eigene IP>`. Hat das Hostinger-Panel eine eigene Firewall, dort dieselben Ports
freigeben. Erst in Stufe 2, mit einem eigenen Deploy-Nutzer: root-Login ganz aus und Docker-Einstellungen.

## Bilder

- Porträt, Halle und Tisch auf der Startseite sind mit KI erzeugt (`src/assets/bilder/`) und tragen am Bild den
  Hinweis „KI-generiert“ (KI-Verordnung Art. 50). Das Foto unter „Über mich“ ist echt.
- Projektbilder sind reine Zuschnitte echter Aufnahmen vom Oktober 2026 (`src/assets/projekte/`), nicht bearbeitet.
- Vorschaubild für Link-Vorschauen: `node scripts/vorschau.mjs . src/assets/vorschau.png`.

## Anfrageformular

Das Formular schickt per POST ein JSON an `/api/anfrage` auf derselben Domain. Caddy leitet `/api/anfrage` an den
Website-Dienst weiter (`website-dienst/` im Portal-Repo `~/Workspace/kochConsultingPlatform`, Port 3100). Er speichert die Anfrage, schickt mir eine
Hinweis-Mail und dem Absender eine kurze Bestätigung (ohne seine Nachricht). Felder: `name`, `firma`, `email`,
`telefon`, `nachricht`, `seite` (nur Origin und Pfad), `website` (Honigtopf), `check` (Ergebnis des
Zeitfresser-Checks oder `null`), `aufruf` (ID des Seitenaufrufs, nur für den Zähler „Anfrage gesendet“ in der
Statistik) und `dauer` (ms seit dem Laden der Seite). Anfragen unter 3 s verwirft der Dienst als Spam,
deshalb wartet das Formular notfalls kurz. Fehlermeldungen des Dienstes zeigt das Formular in seiner
Statuszeile an. Lesen und bearbeiten lassen sich die Anfragen im Koch Consulting Portal unter „Anfragen“.

Andere Adresse: in einer Datei `.env` im Projektordner eintragen.

```
PUBLIC_ANFRAGE_URL=https://deine-adresse/api/anfrage
```

Liegt die Adresse auf einer anderen Domain, muss sie Anfragen von jtkconsulting.de erlauben (CORS).
Mit `PUBLIC_ANFRAGE_URL=` (leer) öffnet das Formular stattdessen das E-Mail-Programm mit der fertigen Nachricht.

## Besucher-Statistik

`src/scripts/tracking.ts` misst die Nutzung ohne Cookies und ohne Speicher im Browser: Seitenaufruf,
Herkunft (nur die Domain), Kampagnenparameter (`utm_*`), sichtbare Zeit, Scrolltiefe, gesehene Abschnitte (`section[id]`), Klicks auf Schaltflächen und
Links, den Zeitfresser-Check (nur Schritte, nie Inhalte) und den Beginn des Formulars. Die Ereignisse gehen gesammelt per
`sendBeacon` an `/api/e`, ebenfalls an den Website-Dienst; das Dashboard steht im Koch Consulting Portal unter
„Anfragen → Statistik“. Der Dienst speichert keine IP-Adressen und erkennt Besucher nur innerhalb eines Tages wieder (Details in der
Datenschutzerklärung). Geräteeigenschaften wie Sprache oder Bildschirmbreite liest das Skript bewusst nicht
aus; die Sprache leitet der Dienst aus dem `Accept-Language`-Kopf ab. Wer etwas am Skript ändert, muss
die Liste in `src/pages/datenschutz.astro` mitziehen.

Vom Zeitfresser-Check gehen zwei Ereignisse raus, jeweils 1,5 s nach der letzten Änderung (spätestens beim
Verlassen der Seite): `check_stand` mit allen Angaben, auch ohne Ergebnis (jede Karte von Hand, digital oder
unsortiert, Mengen und ob der Regler selbst bewegt wurde, Team, Stundensatz, Durchrutscher, Wünsche, Ergebnis;
Format `CheckStand` in `website-dienst/API.md`, gebaut in `standFuerStatistik` in `src/scripts/zeitfresser.ts`),
und wie bisher `check_fertig` mit dem Ergebnis. Jeden Check einzeln samt CSV-Export zeigt das Portal unter
„Anfragen → Checks“. Neue Karten, Felder oder Wünsche im Check landen dort von selbst; ändert sich die Form
des Stands, ziehen Dienst (`standPruefen`) und Portal mit.

**Nutzung der Seite.** Was Besucher bedienen, meldet jeder Teil selbst über `nutzung("Bereich", "Aktion")`
aus `src/scripts/nutzung.ts` (nur ein DOM-Ereignis, keine Abhängigkeit vom Tracking). `tracking.ts` zählt je
„Bereich: Aktion“ und schickt je Aufruf einen Stand (Ereignis `nutzung`: Anzahl, Zeitpunkt des ersten Mals,
größter `wert`, letztes `detail`), 5 s nach der letzten Aktion, alle 30 s und beim Verlassen; höchstens 60
verschiedene Aktionen je Aufruf. Dazu `abschnitt_zeit`: wie lange jeder Abschnitt im Bild war. Ein Element mit
`data-gesehen="Bereich: Aktion"` meldet sich einmal, sobald es zur Hälfte zu sehen ist (Bergbild, freie Termine).
Das Portal zeigt alles unter „Anfragen → Statistik“ (Nutzung der Seite, Trichter, abgebrochene Buchungen) und
je Besuch unter „Letzte Besuche“.

| Bereich | Wo gemeldet | Beispiele |
| --- | --- | --- |
| Check | `zeitfresser-check.ts` | Ergebnis angezeigt (Stunden, Stufe), Richtwerte geöffnet |
| Termin | `termin.ts`, `Anfrage.astro` | Zeiten angezeigt, Uhrzeit gewählt, Feld „Name“ begonnen, Absenden geklickt, Hinweis, gebucht |
| Anfrage | `anfrage.ts` | Feld „Nachricht“ begonnen, Absenden geklickt, gesendet, vom Dienst abgelehnt, aus dem Check vorbelegt |
| Kopf, Hero, Ablauf … | `tracking.ts` | Knopf „…“ und Link „…“ mit dem Abschnitt, in dem sie stehen |

Regeln: Bereich und Aktion sind feste Wörter (Wechselndes in `detail` oder `wert`, sonst wird die Statistik
unlesbar). **Nie Eingaben** von Besuchern melden, nur Schritte und Feldnamen. Die Trichter-Schritte
„Termin: Zeiten angezeigt / Uhrzeit gewählt / Angaben begonnen / Absenden geklickt“ und „Anfrage: Absenden
geklickt“ stehen auch im Dienst (`TERMIN_SCHRITTE`, `ANFRAGE_ABSENDEN` in `statistik.ts`) – umbenennen nur
gemeinsam. Neue Messpunkte in die Liste in `src/pages/datenschutz.astro` aufnehmen, wenn sie dort nicht schon
gedeckt sind.

Lokal: Website-Dienst mit `npm run dev` in `~/Workspace/kochConsultingPlatform/website-dienst` starten (Port 3100), dann hier
`npm run dev`. Der Vite-Proxy in `astro.config.mjs` leitet `/api` dorthin (anderer Port: `JTK_DIENST_URL`). Läuft der Dienst nicht, gehen Statistik und Formular ins Leere; die Seite selbst funktioniert
trotzdem.

Auf dem Server leitet `deploy/Caddyfile` (bzw. `npm run einrichten`) nur `/api/anfrage`, `/api/e`,
`/api/gesundheit`, `/api/termine` (samt `/api/termine/*`) und `/api/ki/*` an `127.0.0.1:3100` weiter; alle anderen `/api/*` beantwortet Caddy mit 404. Die
Portal-API des Dienstes ist nur über `app.koch.consulting` erreichbar. `/api/ki/*` geht unkomprimiert durch
(`@komprimieren`) und bewusst ohne `flush_interval`: Server-Sent Events reicht Caddy von selbst sofort durch, und nur
so bricht er die Anfrage an den Dienst ab, wenn der Besucher geht (dann endet auch der Aufruf bei Anthropic). Auf dem
VPS muss mindestens Caddy 2.11.7 laufen, denn 2.11.6 bricht Streams auf POST über HTTP/1.1 nach 60 s ab; 2.11.8
beendet außerdem zu langsame Uploads sauber. Die Fristen in `deploy/Caddyfile` (`read_header`, `read_body`) gelten nur
für die Anfrage, nicht für die Antwort; eine Frist für die ganze Antwort (`write`) ist bewusst nicht gesetzt.

Außerdem setzt `deploy/Caddyfile` die Sicherheitskopfzeilen der statischen Seite (HSTS zunächst 300 s,
`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP), entfernt `Server` und `Via`,
erlaubt den Jahres-Cache nur für vorhandene Dateien unter `/_astro/`, schickt HTML mit `no-cache` und Fehlerseiten mit
`no-store` und liefert versteckte Dateien (`.git`, `.env*`, `.DS_Store`) und Source Maps nicht aus. Nutzt die Seite
eine neue Browser-Funktion (Kamera, Standort, Bewegungssensoren …), muss sie dort aus der `Permissions-Policy` raus.
Für `app.koch.consulting` reicht Caddy nur `/api/portal(/*)`, `/api/google/rueckruf` und `/api/gesundheit` an den
Dienst weiter, alles andere ist 404.

## Suchmaschinen

Die Seite gibt es nur unter `https://jtkconsulting.de`. `koch.consulting` und alle `www.`-Adressen leiten per 301
dorthin (`deploy/Caddyfile`), Mail und `app.koch.consulting` betrifft das nicht.

- `public/robots.txt`: Alle Suchmaschinen und KI-Crawler dürfen alles lesen, auch zum Training (Entscheidung vom
  23.10.2026). Darin der Verweis auf die Sitemap.
- `dist/sitemap.xml` schreibt die kleine Integration in `astro.config.mjs` beim Bauen, mit allen Seiten außer der 404.
  Neue Seiten kommen von selbst dazu.
- Strukturierte Daten (JSON-LD) stehen nur auf der Startseite und kommen aus `src/data/strukturdaten.ts`:
  Website, Firma (`Organization`) und Person. Alles dort muss auch sichtbar auf der Seite stehen, deshalb ohne
  Straße und Postleitzahl (die private Adresse steht nur im Impressum).
  Neue Profile (LinkedIn, Google-Unternehmensprofil, Verzeichnisse) in `kontakt.profile` eintragen, sie werden
  zu `sameAs`. Nach Änderungen auf https://validator.schema.org prüfen.
- Title, Description und die Dachzeile in der h1 der Startseite nennen Leistung und Ort („IT-Beratung … in
  Düsseldorf“). Die Marke heißt überall „JTK Consulting“, nie nur „JTK“ und ohne „Koch Consulting“.
- Search Console und Bing Webmaster Tools brauchen kein Skript auf der Seite (Bestätigung per DNS-TXT).

## Wo was steht

| Was | Datei |
| --- | --- |
| E-Mail, Telefon, Ort, Profile für Suchmaschinen | `src/data/kontakt.ts` |
| Titel und Beschreibungen aller Seiten | `src/data/seiten.ts` |
| Strukturierte Daten (JSON-LD) | `src/data/strukturdaten.ts` |
| Sitemap, Sperrliste, robots.txt | `astro.config.mjs`, `scripts/sperrliste.mjs`, `public/robots.txt` |
| Meldestelle für Sicherheitslücken (vor `Expires` erneuern, spätestens Oktober 2027) | `public/.well-known/security.txt` |
| Texte der Startseite (Leistungen, Zusammenarbeit, Fragen) | `src/data/startseite.ts`, `src/pages/index.astro` |
| Projekte (Startseite und Projektseiten) | `src/data/projekte.ts`, `src/pages/projekte/[id].astro` |
| Zeitfresser-Check | `src/data/zeitfresser-check.ts`, `src/components/ZeitfresserCheck.astro`, `src/scripts/zeitfresser-check.ts` |
| Terminbuchung und Anfrageformular | `src/components/Anfrage.astro`, `src/scripts/termin.ts`, `src/scripts/anfrage.ts` |
| Farben, Schrift, Raster | `src/styles/global.css` |
| Besucher-Statistik | `src/scripts/tracking.ts` |
| BrandScript | `docs/brandscript.md` |
