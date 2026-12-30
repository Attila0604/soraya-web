# Soraya – Projektüberblick für Claude

Dieses Dokument fasst das ganze Soraya-Projekt zusammen, damit ein neuer Chat ohne Erklärungen
weiterarbeiten kann. Es gilt für alle fünf Repos (siehe unten). Stand: Oktober 2026.

## Wer und wie

- Inhaber: **Attila** (GitHub `Attila0604`). Schreibt **Deutsch** (oft schnell getippt, Tippfehler normal),
  ist kein Entwickler. Antworten bitte **auf Deutsch, einfach, ohne Fachjargon**, kurz und mit klaren
  Schritten. Er schickt oft **Screenshots** (Handy/PC) – darauf konkret eingehen.
- Er möchte, dass Dinge **umgesetzt und live gestellt** werden (PR → Merge → Deploy prüfen), nicht nur
  vorgeschlagen. Bei echten Entscheidungen (Geld, Konten, Löschen, Veröffentlichen) vorher fragen.
- Sprachen der App und Inhalte: **DE, EN, HU, IT** (Ungarisch ist ihm wichtig: muttersprachlich, keine
  deutschen Reste).

## Feste Regeln

- **Nie** Passwörter, Signing-Key-Passwörter oder API-Keys im Chat erfragen oder ausgeben. Geheimnisse
  trägt Attila selbst in Railway/Vercel ein.
- Das **Demo-Konto** `kovacs.attilazsolt@gmx.at` nicht verändern.
- Keine Modellnamen in Commits/PRs. Keine Umgehung von gesperrten Netzwerk-Hosts.
- **Meta/Facebook:** Attilas Facebook-Profil hat seit 19.01.2021 eine dauerhafte **Werbe-Einschränkung**
  (keine Werbekonten, keine Business-Assets verwalten; Portfolio „Affliate with Attila“ ebenfalls gesperrt,
  Portfolio „Attila Zsolt Kovacs“ ist sauber). **Niemals** raten, neue Profile/Werbekonten anzulegen
  (Umgehung → Totalsperre). Bezahlte Werbung → **Google Ads (App-Kampagne)**. Organisches Posten über
  die API sollte gehen (noch nicht getestet).

## Produkte, Repos, Hosting

| Teil | Repo | Hosting / URL |
|---|---|---|
| Web-App (PWA, auch als Android-App) | `Attila0604/soraya-web` | Vercel · https://app.sorayaluxuryastroguide.com |
| Landingpage | `Attila0604/soraya-landing` | Vercel · https://www.sorayaluxuryastroguide.com |
| Backend „astro-engine“ (FastAPI) | `Attila0604/astro-engine` | Railway · https://astro-engine-production-7b18.up.railway.app |
| Marketing-Agent „Soraya-Agent“ (FastAPI + Dashboard „Content Studio“) | `Attila0604/Soraya-Agent` | Railway · https://soraya-agent-production.up.railway.app (HTTP-Basic-Login) |
| Datenbank/Auth | Supabase Projekt `qpvniafpajeafcwsrtds` | – |

- Android: Play-Store-App `com.sorayaluxuryastroguide.app.twa` (TWA, gebaut mit **PWABuilder**; für ein
  neues App-Icon muss ein neues AAB mit dem **alten** Signing-Key und höherem Versionscode gebaut werden).
  **18.11.2026:** Version **3 (1.0.2)** mit neuem Portal-Symbol veröffentlicht (PWABuilder „Use mine“, Upload-Schlüssel
  = `signing.keystore` vom 05.08. in Attilas OneDrive „Projekten/Soraya/Soraya - Google Play package“). Nächstes Update:
  Versionscode 4. Offen: Händlerstatus (EU/DSA) in der Play Console bis 01.02.2027 angeben – Attilas Entscheidung.
- Deploy: Merge auf `main` → Vercel/Railway deployen automatisch. Status prüfen mit
  `gh api repos/Attila0604/<repo>/commits/main/status`. Reihenfolge bei Abhängigkeiten: erst Engine, dann Web.
- Arbeitsweise bisher: Feature-Branch → PR (über GitHub-MCP) → Squash-Merge mit vollem `expectedHeadSha`
  → Deploy-Status prüfen → kurze Erklärung auf Deutsch.

## Web-App (`soraya-web`)

- Statisches Vanilla-JS: `index.html`, `app.js` (Hauptlogik), `soraya.css`, Module `c58…c75-*.js`,
  `sw.js` (Service Worker, network-first; **bei jeder Änderung `CACHE_VERSION` erhöhen**, aktuell
  `soraya-v111`, `APP_VERSION` in `app.js` = `web-v111`).
- Ungarischer Artikel vor eingesetzten Wörtern: `{az:sign}` in `i18n/hu.js` ergibt „az Oroszlán“ / „a Rák“ (`i18n.js`).
- i18n: deutsche Quelltexte sind die Schlüssel; Übersetzungen in `i18n/en.js`, `i18n/hu.js`, `i18n/it.js`
  (je ~644 Einträge), `t()` in `app.js`, `i18n.js` blendet die Seite bis zur Übersetzung aus (kein Flackern).
- Funktionen: Schnellstart ohne Konto (Sonne/Mond), Profil, Geburtshoroskop/Radix, Tageshoroskop,
  Tiefen-Analyse (Hintergrund-Auftrag mit Fortschritt), Partner-Vergleich in % (Hintergrund-Auftrag),
  Chat, Einladungslinks, Teilen-Bilder (Trio + Partner, Story 1080×1920, `?q=teilen-trio|teilen-partner`),
  Link-Kennung `?q=` (Quelle wird gemerkt und gezählt).
- **Design-Linie (v44/v45, „ruhiger & edler“, radikal reduziert):** pro Bildschirm eine Überschrift ohne Untertitel, eine Hauptaktion; Knöpfe 44 px (PC 42 px), höchstens ein Gold-Knopf pro Bereich,
  Nebenaktionen als Text-Link (`.text-link`), kleine Knöpfe `.btn-sm`. Lange Texte über **einen** Helfer
  `c75-mehr-lesen.js`: `data-more="3"` (Zeilen), `data-more="p"` (erster Absatz), `data-more="sections"`
  (Deutung: je Kapitel Titel + erster Absatz) → „Mehr lesen ⌄ / Weniger ⌃“ (aria-expanded, Text bleibt im HTML).
- Sternzeichen-Symbole kommen aus `fonts/soraya-zeichen.woff2` (Font `SorayaZeichen`, unicode-range),
  damit Android keine lila Emojis zeigt.
- **„Folge Soraya“ (24.10.):** runde Symbole Instagram `soraya.astroguide` + TikTok `@soraya.astroguide` über der Fußzeile
  (App: `.social-footer`, Landing: `.f-social`). Facebook-Seite: `https://www.facebook.com/profile.php?id=61593475273478`
  (auch in Landing-`sameAs`).
- **Mit Google anmelden (18.11.):** `/login` zeigt „Weiter mit Google“ (Google Identity Services + One Tap, danach
  `supabase.auth.signInWithIdToken` mit Nonce) – kein supabase.co im Google-Fenster. Öffentliche Client-ID in `config.js`
  (`googleClientId`), Secret nur in Supabase (Provider Google, „Skip nonce checks“ AUS). Google-Cloud-Projekt „Soraya“,
  OAuth-Client „Soraya Web“ (JS-Quelle app.sorayaluxuryastroguide.com), App „In Produktion“, ohne Logo (sonst Prüfung).
  Im Facebook-/Instagram-Browser blockiert Google → dort Hinweis „In Chrome öffnen“. Von Attila getestet: funktioniert.
- **Weg zum Konto (22.12.):** Geburtsdatum aus dem Schnellstart/Profil-Entwurf + Ziel gehen bei der E-Mail-Registrierung ins eigene Konto
  (`user_metadata.soraya_start`, `login.js startDaten`), weil die Bestätigungs-Mail oft in einem anderen Browser aufgeht; nach dem Speichern des
  Profils gelöscht. `?willkommen=1` nach der Anmeldung → neues Konto ins vorausgefüllte Profil, danach zum gewünschten Bereich
  (`soraya_start_ziel`, von der Startseite = `jahr`). Frisch geöffnete Links `?section=…` führen in den Bereich, Neuladen/normaler Start bleibt auf Home.
- **Besser lesbar (22.12., v67):** Schriftgrößen in `soraya.css` mindestens 11,5–12 px (nichts Kleineres mehr einführen). Gäste sehen in Analyse und
  Chat nur die Konto-Karte (keine leeren Bereiche). „Was heute auf dich wirkt“ in Alltagsworten (`transitAlltag`), Fachbegriff klein darunter.
  „Vollmond“/„Neumond“ nur am genauen Tag (`phaseGenau`).
- **Ruhiger Start (27.12., v70):** Startseite zeigt sofort den gemerkten Stand (`KEYS.start`, `zeigeStartSofort`), Platzhalter `.laedt` halten die Größe,
  bis der Text von heute da ist. Weitere Personen löschen: Partner-Bereich → „Person löschen“ (`/mobile/people/delete`, nie das eigene Profil).
- **3D-Bilder (27.12.):** eigene Blender-Bilder statt Fremdbilder: `brand/mond-3d.webp` (Karte 2027), `kugel-3d` (Chat, nur vor dem Gespräch), `ringe-3d` (Partner,
  nur vor dem Ergebnis: `.compat.leer`), `portal-3d` (Jahr); Landing `brand/tierkreis-3d.webp` + `brand/zeichen-3d/<ari…pis>.webp`; Szenen in
  `soraya-landing/tools/blender/` (`pip install bpy`, Python 3.11). Bewegte Fassungen `*-bewegt.webp` (animiertes WebP, nahtlos) auch in den
  Wartezeiten (Analyse, Partner, Jahr); `<picture>` zeigt bei „weniger Bewegung“ das Standbild.
- **Lebendiger (28.12., v73):** **3D-Mond** `mond3d.js` (WebGL ohne Bibliothek, ~5 KB; Oberfläche `brand/mond-karte.webp` = NASA-LRO-Karte,
  gemeinfrei) in der Mondphasen-Karte: echte Phase, dreht sich langsam, mit dem Finger drehbar; das SVG bleibt als Fallback darunter
  (ohne WebGL), bei „weniger Bewegung“ steht er still. Gleiche Datei auf der Landingpage (Kopfbereich, `#heroMond`). **Tageskarte:** „Dein Tag“
  liegt einmal am Tag verdeckt und dreht sich beim Antippen um (`tageskarte()`, gemerkt in `soraya_tag_auf` je Person+Tag, Ereignis
  `tageskarte_auf`). **Partner-Lichtspiel:** nur bei frisch berechnetem Ergebnis (`zeigeSynastrie(data, true)` aus `synFertig`) kreisen zwei
  Lichtkugeln, verschmelzen mit Funken, dann zählt die Prozentzahl hoch (`lichtspiel()`).
- **Noch lebendiger (28.12., v74):** **Radix in Gold** – „Dein Himmelsbild“ zeichnet sich beim ersten Anblick ein (Ringe, Zeichen, Häuser,
  Planeten gleiten an ihren Platz, zuletzt Aspekte; `radixEinzeichnen()`, SVG-Gruppen `.w-rahmen/.w-zeichen/.w-haus/.w-asp/.w-pl`, einmal je
  Horoskop). **Sammelkarten:** Sonne/Mond/Aszendent-Karten und `#jahrKarte` neigen sich unter Finger/Maus mit goldenem Glanz (`neigeKarten()`, `.neigt`).
  **Trio:** ☉/☾/AC-Leiste oben auf Home schwingt nacheinander herein (`.trio-kommt`). Alles aus bei „weniger Bewegung“.
- **Runde 3 (28.12., v75):** Chat ruhiger: vor dem Gespräch nur 2 Vorschläge, nach einer Antwort nur „Erzähl mir mehr dazu.“, kein
  „Tagesbotschaft“-Knopf mehr; beim Warten kreist ein Stern um einen Mond (`.schreibt-bahn`). Jahreshoroskop baut sich Stück für Stück auf
  (`.jahr-kommt`). Einmal am Tag eine Sternschnuppe über dem Kopf der Startseite (`sternschnuppe()`, `soraya_schnuppe`). Landing: 3D-Medaillons
  (`brand/zeichen-3d/klein/`, auch in `tools/seiten.mjs`), Kacheln/Funktions-Karten neigen sich mit Glanz, Sternschnuppen im Kopfbereich.
  Engine: Chat-Antworten mit deutschen Resten (en/hu/it) bekommen einen Lektorat-Durchgang (`chat.py`).
- **Medaillons (29.12., v76):** Karten Sonne/Mond/Aszendent und Schnellstart-Ergebnis zeigen die 3D-Medaillons (`medaillon()`,
  `brand/zeichen-3d/klein/` auch in soraya-web; bei unsicherem Zeichen bleibt das Symbol). Landing: Ergebnis „Probier es“ ebenso.
- **3D-Planeten (29.12., v78):** eigene Blender-Planeten (Sonne…Pluto, Mond mit NASA-Karte, feine Goldbahn; Saturn/Uranus mit eigenen
  Ringen) in `brand/planeten/<sun…pluto>.webp` (112 px, zusammen ~30 KB) in der Planetenliste der Analyse und bei „Was heute auf dich wirkt“/
  Himmel (`glyphHtml()`, `PLANET_BILD`: Planetenzeichen → Bild, andere Zeichen wie AC bleiben Text). Szene `soraya-landing/tools/blender/planeten.py`
  (`python planeten.py <ziel.png> 256 40 <Sun|Moon|…> [mondtextur.jpg]`, bpy 5.0 unter Python 3.11).
- **3D-Elemente + Schriftstufen (29.12., v79):** Blender-Elemente Feuer/Erde/Luft/Wasser (`brand/elemente/<fire|earth|air|water>.webp`,
  `ELEMENT_BILD`) in der Elemente-Balance der Analyse und beim Element des Sonnenzeichens; Szene `soraya-landing/tools/blender/elemente.py`.
  Am Handy (≤520 px) feste Schriftleiter am Ende von `soraya.css` („SCHRIFTSTUFEN AM HANDY“): Mini 12 · Klein 13,5–14 · Text 15 · Lesetext 16,5 ·
  Karten-Titel 17 · Titel 20 · Seiten-Titel 28 – neue Texte bitte in diese Stufen einordnen.
- **Elemente neu + bewegt (29.12., v81):** Feuer = Flammen in goldener Feuerschale, Erde = Smaragd-Kristalle auf Stein, Luft = Wolke mit
  goldenen Windwirbeln, Wasser = Tropfen über Wellenringen in goldener Schale. Bewegte Schleifen `brand/elemente/<k>-bewegt.webp` (24 Bilder,
  `elementBild()` mit `<picture>`, Standbild bei „weniger Bewegung“), in der Elemente-Balance 44 px. Szene `elemente.py <ziel> <kante> <samples> <art> [phase 0..1]`.
- **Tageskarte mit Armillarsphäre (29.12., v82):** Rückseite von „Dein Tag“ zeigt eine goldene Armillarsphäre aus Blender (`brand/armillar-3d.webp`,
  Szene `soraya-landing/tools/blender/armillar.py <ziel> <kante> <samples> [phase]`); die drehende Fassung `armillar-bewegt.webp` (~280 KB) lädt erst
  1,2 s später nach (nicht bei „weniger Bewegung“ oder Datensparmodus).
- **Siebengestirn (29.12., v83):** „Tage in Folge“ unten in „Dein Tag“ wieder sichtbar, aber ruhig: Blender-Sternbild `brand/siebengestirn/<1–7>.webp`
  (je Tag ein goldener Stern mehr, Goldlinie dazwischen, ab 7 vollständig) + kurze Zeile („{n} Tage in Folge“ / „Dein erster Stern …“ /
  „Dein Sternbild ist vollständig …“, 4 Sprachen); neuer Stern leuchtet einmal auf (`.neuer-stern`). Szene `siebengestirn.py <ziel> <breite> <samples> <n>`.
- **Aspekt-Symbole (29.12., v84):** Karten Harmonisch/Spannung/Neutral in der Analyse mit Blender-Symbolen (`brand/aspekte/<harmonisch|spannung|neutral>(-bewegt).webp`,
  Trigon in Gold, Quadrat in Roségold, Konjunktion = zwei Perlen im Goldring; wiegen sich sanft, `aspektBild()`). Szene `aspekte.py <ziel> <kante> <samples> <art> [phase]`.
- **Symbol-Medaillons (30.12., v86, „seriöser“ auf Attilas Wunsch):** Zeilen im Horoskop (Fokus ✶ Polarstern, Liebe ♀, Beruf ☉, Ritual ☾ →
  `brand/bereiche/<fokus|liebe|beruf|ritual>.webp`) und im Partner-Bereich (Harmonie △, Spannung □, Magnetismus ⚭, Dialog ☿ →
  `brand/partner/<harmonie|spannung|magnet|dialog>.webp`), je 64 px: Goldmünze mit dunkler Nacht-Emaille und klassischem Zeichen als Goldlinie.
  Szene `symbol_medaillon.py <ziel> <kante> <samples> <stern|venus|sonne|mond|trigon|quadrat|ringe|merkur>`. Keine verspielten Emoji-Formen mehr.
  **Wichtig:** `/brand/*` wird am Handy 1 Tag zwischengespeichert – wer ein Bild unter gleichem Namen ersetzt, hängt `?v=<n>` an (hier `?v=2`), sonst sieht man bis zu 24 h das alte.
- **Jahreshoroskop-Medaillons (30.12., v88):** gleicher Münz-Stil im Bereich Jahr: Themen I/II/III (`brand/jahr/<eins|zwei|drei>.webp`),
  „Deine Sternstunden“ = Jupiter ♃, „Hier langsamer“ = Saturn ♄ (`brand/jahr/<jupiter|saturn>.webp`, `.r7-kopf`). Szene `symbol_medaillon.py … <jupiter|saturn|eins|zwei|drei>`.
- **Anmeldung + Landing-Schritte (30.12., v89):** `/login` zeigt oben das 3D-Portal (`brand/portal-3d.webp`, 88 px) statt des flachen Logos.
  Landing „So entsteht deine Deutung“: Schritte als Münzen I/II/III (`soraya-landing/brand/jahr/<eins|zwei|drei>.webp`).
- **Deine Menschen mit Medaillons (30.12., v90):** Personen auf der Startseite zeigen das 3D-Medaillon ihres Sonnenzeichens
  (`personAvatar()`, `sonnenKeyAusDatum()` aus `birth_date`; an Wechseltagen ±1 Tag bleiben die Anfangsbuchstaben).
- **Sprachprüfung (30.12., v91):** alle 890 Texte in EN/HU/IT gelesen; Auslassungspunkte einheitlich „…“ (EN/HU/IT ohne Leerzeichen davor, Deutsch mit Leerzeichen), HU „meghívólink“ zusammen, IT „begli incontri“/„e-mail“, „Soraya-Mitglied“ mit Bindestrich. Prüfskript: fehlende Schlüssel, Platzhalter, deutsche Reste – war sauber.
- **Sternzeichen-Seiten mit Münzen (30.12., Landing):** Fakten Element/Qualität/Herrscher zeigen Gold-Münzen (`soraya-landing/brand/fakten/<feuer|erde|luft|wasser|kardinal|fix|beweglich|mars|venus|merkur|mond|sonne|jupiter|saturn|uranus|neptun|pluto>.webp`, 96 px), `FAKT_MUENZE`/`herrscherHtml` in `tools/seiten.mjs`. Landing-Texte sprachlich geprüft (HU „Skorpió-horoszkóp“ mit Bindestrich, „párkapcsolati összevetés“ wie in der App).
- **Profil mit Medaillons (30.12., v92):** Profil-Karte zeigt statt „✦“/Anfangsbuchstabe das 3D-Medaillon des eigenen Sonnenzeichens (`profilAvatar()`) und kleine Medaillons über Sonne/Mond/Aszendent (`profilMedaillons()`, nur bei sicherem Zeichen). Hinweis: die Karte „Dein Kern“ (`.c46-hero-dashboard`, `#sunProps`) auf Home ist ausgeblendet – dort nichts Neues einbauen.
- **Partner-Kopf mit Medaillons (30.12., v93):** oben im Partner-Bereich zeigen „Du“ und die zweite Person das 3D-Medaillon ihres Sonnenzeichens (`orbMedaillon()`, eigenes Zeichen aus `TRIO`/`KEYS.birth`, Partner aus `birth_date`; an Wechseltagen Anfangsbuchstaben). **Achtung beim Versionswechsel:** `sw.js` nie mit `open(...,'w').write(open(...).read())` ändern – das leert die Datei.
- **Soraya-Münze im Chat (30.12., v94):** jede Antwort von Soraya (nicht die Begrüßung mit der Kugel, nicht die Warte-Anzeige) beginnt mit einer Gold-Münze mit dem Portal-Logo (`brand/soraya-muenze.webp`, 80 px, nur CSS `.bubble.assistant:not(.greet):not(.typing)::before`), darunter eine feine Goldlinie. Szene `symbol_medaillon.py … portal`.
- **Kopfzeile mit Medaillon (30.12., v95):** angemeldet zeigt der runde Knopf oben links das eigene Sternzeichen-Medaillon statt des Anfangsbuchstabens (`kopfAvatar()`, Zeichen über `eigenerSonnenKey()` – auch vom Partner-Kopf genutzt); Gäste sehen weiter den Mond-Knopf.
- **Kopfzeile rechts (30.12., v96):** Partner-Knopf oben rechts ist eine Gold-Münze mit zwei Ringen (`brand/kopf-ringe.webp`, 128 px, Szene `symbol_medaillon.py … ringe`), gleich groß wie das Medaillon links. Untertitel „Luxury Astro Guide“ bleibt am Handy einzeilig.
- **Sternenbuch (30.12., v97):** In der Analyse steht über „Deine persönliche Analyse ist noch nicht erstellt“ ein goldenes Blender-Buch mit Sternbildern auf den Seiten, darüber dreht sich ein Stern, Funken steigen (`brand/buch-3d.webp` / `buch-bewegt.webp`, `#deutungBuch`, `deutungBuch(an)`; weg, sobald die Deutung da ist oder erstellt wird). Szene `soraya-landing/tools/blender/buch.py <ziel> <kante> <samples> [phase]`. Sonne/Mond/Aszendent-Karten ≤380 px: Wörter wie „ASZCENDENS“ passen ganz hinein.
- **Deine Menschen mit Sternbild (30.12., v98):** Solange noch niemand angelegt ist, zeigt „Deine Menschen“ auf der Startseite ein Blender-Sternbild (großer Stern = du, zwei verbundene Goldsterne, ein dunkler Stern wartet mit Punktlinie; `brand/menschen-3d.webp`, `.menschen-3d`, schwebt sanft). Szene `soraya-landing/tools/blender/menschen.py <ziel> <breite> <samples>`.
- **Gäste in Gold (30.12., v99):** Gäste sehen oben links eine Gold-Münze mit Mondsichel (`brand/kopf-mond.webp`, Klasse `.gast-med`, öffnet den Login), die Konto-Karte der Analyse zeigt ein goldenes Astrolabium, dessen Netz sich dreht (`brand/astrolab-3d.webp` / `astrolab-bewegt.webp`, `.gast-bild`; Szene `soraya-landing/tools/blender/astrolab.py <ziel> <kante> <samples> [phase]`), die Partner-Konto-Karte die Ringe (`ringe-3d.webp`, freigestellt, schwebt).
- **HU „Fontos személyek“ (30.12., v100):** „Deine Menschen“ heißt auf Ungarisch „Fontos személyek“ (Attilas Wunsch), auch im Hinweis zum Partner-Vergleich.
- **Horoskop-Münzen (30.12., v101):** neben „Dein Horoskop“ eine Gold-Münze je Zeitraum – Tag = Sonne am Horizont, Woche = sieben Perlen im Bogen, Monat = Dreifach-Mond (`brand/horoskop/<tag|woche|monat>.webp`, 128 px, `#horoMuenze`, `horoMuenze()` aus `loadHoroscope`). Szene `symbol_medaillon.py … <tag|woche|monat>`.
- **Landing-Schluss in Gold (30.12.):** „Dein Himmel wartet“ zeigt das 3D-Portal (`soraya-landing/brand/portal-3d.webp`, `.cta-portal`, auch am Handy), die Versprechen Tirol / ohne Werbung / alle Geräte sind Gold-Münzen (`brand/werte/<berg|schild|geraete>.webp`, `.wert-med`). Szene `symbol_medaillon.py … <berg|schild|geraete>`.
- **Einladung + Offline (30.12., v102):** Einladungskarte (`#inviteCard`) zeigt oben einen goldenen Blender-Umschlag mit Siegel-Münze (`brand/umschlag-3d.webp`, `.einladung-3d`, schwebt); `offline.html` zeigt das 3D-Portal (in `sw.js` vorab gespeichert, sonst `zeichen.svg`). Szene `soraya-landing/tools/blender/umschlag.py <ziel> <breite> <samples>`.
- **Profil-Münzen (30.12., v103):** Karten Login / Sprache / Geburtsdaten im Profil mit Gold-Münze vor dem Titel (Schlüssel, Weltkugel, Sanduhr; `brand/profil/<schluessel|globus|sanduhr>.webp`, `h4.mit-muenze` + `.titel-muenze`, Text im `<span>` bleibt übersetzbar). Einladung: Jahresfeld breiter (`#inviteForm .form-row-3`). Szene `symbol_medaillon.py … <schluessel|globus|sanduhr>`.
- **Partner-Münzen (30.12., v104):** Karten „Partner einladen“ (Brief mit Stern) und „Zweite Person anlegen“ (Büste mit Plus) im Partner-Bereich mit Gold-Münze vor dem Titel (`brand/partner/<brief|person>.webp`, gleiche Klassen `h4.mit-muenze`/`.titel-muenze` wie im Profil). Szene `symbol_medaillon.py … <brief|person>`.
- **Analyse-Münzen (30.12., v105):** Karten „Dein Himmelsbild“ (Tierkreis-Rad mit Achsen), „Planeten & Häuser“ (Sonne mit Bahnen) und „Harmonie & Balance“ (Waage) mit Gold-Münze vor dem Titel (`brand/analyse/<rad|bahnen|waage>.webp`, `h4.mit-muenze`/`.titel-muenze`). Szene `symbol_medaillon.py … <rad|bahnen|waage>`.
- **PDFs in Gold (30.12., Engine):** Jahreshoroskop- und Analyse-PDF zeigen auf Deckblatt und Schluss das 3D-Portal (`astro-engine/druck/portal.png`), Sonne/Mond/Aszendent als 3D-Medaillons (`druck/zeichen/<ari…pis>.png`), Themen I/II/III, Sternstunden (Jupiter) und „Hier langsamer“ (Saturn) als Gold-Münzen (`druck/muenzen/*.png`, `_bild()`/`_muenze()`/`_medaillon()` in `pdf_druck.py`; fehlt eine Datei, bleibt das alte Symbol).
- **Agent-Posts in Gold (30.12.):** Karussell-Folien zeigen statt flacher Zahlenkreise Gold-Münzen I–IV (`Soraya-Agent/bild3d/muenzen/<eins…vier>.webp`, `muenze_3d()`), Schlussfolie und Reel-Endkarte das 3D-Portal (`bild3d/portal-3d.webp`, 865 px, `portal_3d()`; fehlt es, bleibt das gezeichnete Zeichen). Versionen `bild-14` / `reel-44`; Umfrage A/B/C („Mitmachen“) seit `bild-18` als Münzen `bild3d/muenzen/<a|b|c>.webp` (`MUENZE_ZAHL`, Szene `symbol_medaillon.py … buchstabe_<a|b|c>`). Szene `symbol_medaillon.py … vier`, Portal `objekte.py <ziel> 900 64 portal`.
- **Landing-FAQ mit Münzen (30.12.):** jede Frage in „Gut zu wissen“ mit Gold-Münze (Geschenk, Sanduhr, Schild, Rad, Geräte; `soraya-landing/brand/faq/*.webp`, `.faq-med`), Fragetext im `<span data-t>` (Übersetzung bleibt), Pfeil rechts. Szene `symbol_medaillon.py … geschenk`. Ein kleines 3D-Portal oben auf den Agent-Bildern wurde getestet und verworfen (bei ~100 px dunkler/unschärfer als das gezeichnete Logo).
- **Landing-Zeichenknöpfe (30.12.):** Auswahl „Dein Horoskop heute“ im Kopfbereich zeigt 3D-Medaillons (`brand/zeichen-3d/klein/`, 28 px, `.hh-med`, bei Ladefehler das Zeichen); 4 Spalten, damit lange Namen (Capricorno, Wassermann) ganz passen – vorher ragten sie bei 6 Spalten aus dem Bild.
- **Landing ruhig am Handy (30.12.):** Neigen/Anheben der Kacheln (`.neigt`, `a.zk:hover`, `.zk:hover .zk-med`) nur mit Maus (`hover:hover` + `pointer:fine`) – am Handy sprangen die 12 Sternzeichen beim Wischen hin und her. Gleiches in der App (v106): `neigeKarten()` nur mit Maus. Handy-Kacheln: Medaillon fest 44 px, Name darunter.
- **Landing „Probier es“ mit Münzen (30.12.):** Karten „Dein Sonnen- & Mondzeichen“ (Sonne + Mondsichel, `symbol_medaillon.py … sonnemond`) und „Dein Tageshoroskop heute“ (Sonne am Horizont) mit Gold-Münze vor dem Titel (`soraya-landing/brand/probier/*.webp`, `h3.mit-muenze` + `.t-muenze`).
- **Home-Münzen (30.12., v107):** „Was heute auf dich wirkt“ (Sternschnuppe) und „Deine Menschen“ (zwei Büsten) mit Gold-Münze vor dem Titel (`brand/home/<schnuppe|menschen>.webp`, `h4.mit-muenze`/`.titel-muenze`). Szene `symbol_medaillon.py … <schnuppe|menschen>`.
- **Weitere Münzen (30.12., v108):** „Der Himmel heute“ (Fernrohr, `brand/home/himmel.webp`), Jahr „Monat für Monat“ (Mond im Kranz aus 12 Perlen, `brand/jahr/monate.webp`), Analyse „Deutung“ (Schreibfeder, `brand/analyse/feder.webp`). Szene `symbol_medaillon.py … <fernrohr|monate|feder>`.
- **Start-Münzen + Storys (30.12., v109):** Schnellstart „Dein Kosmos in 10 Sekunden“ = Sonne+Mondsichel (`brand/home/kosmos.webp`), „Erste Schritte“ = Perlenweg (`schritte.webp`), App-Hinweise = Handy (`handy.webp`). **Agent-Storys wechseln täglich** (Attilas Wunsch, `bild-15`): nennt die Story ein Sternzeichen → 3D-Medaillon/3D-Element, sonst Symbol, jeden 4. Tag der echte Mond; Symbole als goldene 3D-Münzen aus Blender (`bild3d/symbole/<motiv>.webp`, alle 22 aus `symbole.MOTIVE`, `symbol_3d()`, `bild-16`, seit `bild-17` auch auf Feed-Titelbildern, seit `reel-45` als drehende Münze im Reel (`motive.Symbol`); Szene `symbol_medaillon.py … s_<motiv>`); Knopf rotiert (Horoskop gratis / Wie gut passt ihr? / Mondzeichen gratis / Frag Soraya, `STORY_KNOPF`, `story_tag()` in `medien.py`).
- **Letzte flache Stellen (30.12., v110):** Trio-Leiste oben auf Home zeigt ☉/☾ als kleine 3D-Planeten (`trioGlyph()`, `.trio-pl`, AC bleibt Text); Partner-Kopf: Herz-Münze zwischen den Personen (`brand/partner/herz.webp`, aus Agent-Symbol `herz`), ohne gewählte Person die Münze „Person mit Plus“ (`person.webp`) statt „?“. Landing: Funktion Geburtshoroskop = 3D-Astrolabium (`brand/funktionen/astrolab.webp`), App-Bild im Funktionen-Bereich mit Medaillons (`.am-med`). Bewusst flach geblieben: Navigationsleiste unten, Marken-Logos (Instagram/TikTok/Facebook/Google Play), Glyphen im Radix-Rad (Fachdiagramm), kleines Logo oben links.
- **Content Studio + letzte Zeichen (30.12., v111):** Agent-Dashboard: Logo oben links = Soraya-Münze, 24 Überschriften mit Gold-Münzen (`Soraya-Agent/muenzen/<name>.webp`, 96 px, Route `/muenzen/<name>.webp` nur mit Login, `.h-muenze`; am Handy 26 px, Kommentar-Zeile am Handy ohne Münze). App: Knöpfe „Einladen“/„Einladungslink teilen“ mit Herz-Münze (`.knopf-muenze`, neue Schlüssel ohne ♡), Monate im Jahreshoroskop mit Münzen Liebe/Beruf/Fokus statt ♡◆✦ (`.monat-muenze`), Statusmeldungen ohne „◈“ (wird in `status()` entfernt).
- **Teilen-Bilder in 3D (29.12., v80):** Story-Bilder nutzen die Blender-Bilder: Trio = 3D-Medaillons (`brand/zeichen-3d/<key>.webp`, 420 px,
  nur beim Teilen geladen), Partner = `ringe-3d.webp` + Prozent + Goldbalken, Jahr = `portal-3d.webp` über der Jahreszahl; fehlt ein Bild,
  wird die alte gezeichnete Fassung genommen.
- Logo „Portal“ (Art-déco-Bogen mit Mond und Stern) in `brand/`, Favicons/Icons im Root.
- **Jahreshoroskop + PDFs – LIVE seit 29.11.** (Freigabe Attila nach zwei Gutachten-Runden): Web `JAHR_AKTIV = true` in `app.js`;
  Engine an, Railway `JAHR_AKTIV=0` schaltet aus. Lebensphasen nach Alter (`jahr.lebensphase`), harte Phasen nach Stärke
  (`jahr.harte_phasen`), Punkte gedeckelt (`jahr.begrenze_werte`), ungarischer Feinschliff (`ungarisch.feinschliff`). Analyse-PDF bleibt aktiv. Echter Testlauf: ~2 Min.
  (`/public/jahr-status`, `/public/jahr-test`). Startseite-Karte „2027“ (`#jahrKarte`, Gäste → Registrieren), Bereich `#jahr`
  (`?section=jahr`): Start/Status über `/mobile/jahr/start|status` (Hintergrund-Auftrag, ~2 Min.), Motto, 3 Themen,
  Sternstunden, „Hier langsamer“, 12 Monate als Aufklapper; Knöpfe PDF, Teilen (PDF-Datei), Story-Bild (`teileJahr`, `q=teilen-jahr`).
  Tiefen-Analyse hat „PDF herunterladen“ (`/mobile/analysis/pdf`). Engine: `jahr.py` (Swiss Ephemeris: Transite,
  Finsternisse, Rückläufigkeiten, Lunationen), `jahres_text.py` (Opus, Schreiben + muttersprachliche Endredaktion gegen die
  Daten; Railway `JAHR_MODEL`/`JAHR_EFFORT`), `jahres_jobs.py` (Speicher: privater Storage-Bucket `soraya-dateien`, keine
  Tabelle), `pdf_druck.py` (WeasyPrint, Schriften in `druck/`), Limits `LIMIT_JAHR` 1/Tag je Konto, `LIMIT_JAHR_GESAMT` 10/Tag (~0,19 $ je Stück → max. ~2 $/Tag).
  Muster-PDF: `/public/muster/jahr.pdf?lang=hu`. Seit 29.11. gleiches Modell/Denktiefe wie die Analyse: ca. 0,14 $ und ~80 s je Jahreshoroskop; Seite „Dein Horoskop in Kürze“
  (`portrait`), je Monat `bezug` (Satz zum Geburtshoroskop), Transite auch zu Uranus/Neptun/Pluto, IC/DC, QR-Code im PDF.

## Landingpage (`soraya-landing`)

- `index.html` (4 Sprachen über `data-t`-Schlüssel + `L`-Objekt im Script). **SEO (20.10.):** `node tools/seiten.mjs`
  erzeugt daraus `en.html`/`hu.html`/`it.html` (URLs `/en`, `/hu`, `/it`, feste Sprache), 48 Sternzeichen-Seiten aus
  `inhalte/zeichen/<lang>/*.json` (`/sternzeichen/<slug>`, `/en/zodiac/…`, `/hu/csillagjegyek/…`, `/it/segni-zodiacali/…`),
  4 Übersichten und `sitemap.xml`. **Nach jeder Änderung an `index.html` oder den Inhalten das Skript laufen lassen und
  die erzeugten Dateien mit committen.** `cleanUrls` in `vercel.json`. Besuche der Zeichen-Seiten zählen als `q=seo-<slug>`.
- Bereiche: Hero mit Store-Knöpfen (Android → Play, iPhone → Web-App), „Probier es jetzt gleich“
  (Sonne/Mond über `/public/preview`, Tageshoroskop über `/public/sign-horoscope`), Funktionen,
  Video, „So einfach geht's“, FAQ, Schluss-Aufruf, feste „Kostenlos starten“-Leiste am Handy.
- `?q=` wird gezählt (`/public/event`) und an die App-Links weitergereicht.

## astro-engine (Backend)

- FastAPI auf Railway, Version ~2.20. Wichtig: `main.py`, `chart_engine.py`, `agents.py`, `analysis.py`,
  `analysis_jobs.py`, `synastry_reading.py`, `synastrie_jobs.py`, `horoscope.py`, `public_content.py`,
  `namen.py` (Namen in 4 Sprachen + Prüfung auf deutsche Reste), `limits.py` (Kostenbremse).
- Öffentliche Endpunkte: `/public/preview`, `/public/sign-horoscope`, `/public/invite/...`, `/public/event`,
  `/public/horoskop-status` (Fehlersuche Tageshoroskop: Versuche + letzter Fehler je Zeichen/Sprache).
  App-Endpunkte unter `/mobile/...`. Statistik für den Agenten: `/internal/statistik`
  (Header `X-Agent-Token` = `AGENT_STATS_TOKEN`, in beiden Diensten gleich).
- **Horoskope genau (26.12.):** Ohne Geburtszeit keine Achsen, Häuser und Mond-Aspekte (`agents._gesichert`, `chart_engine.ACHSEN`), an Wechseltagen
  beide Mondzeichen. Woche/Monat = nächste 7/30 Tage, jeder Tag gerechnet (`zeitraum.py`, auch für den Chat). Ungarisch-Regeln und feste
  Korrekturen für alle Texte in `ungarisch.py`. Tageshoroskop: je Zeichen eigenes Lebensthema + Tipp-Art (`public_content._eigener_blick`).
- Claude-Modelle per Railway-Variablen (`ANALYSIS_MODEL`, `SYNASTRY_MODEL`, `LEKTORAT_MODEL` …).

## Soraya-Agent (Marketing-Automatik)

Dashboard „Content Studio“ (`dashboard.html`) mit Reitern **Heute, Plan, Studio, Zielgruppen, Posten, Wirkung**.

- **Tagesplan** (`tagesplan.py`, `redaktion.py`): aus echten Himmelsdaten pro Sprache täglich Feed-Post,
  Reel (Text-Video) und Story. Jeder Wochentag eigenes Format (Deine Woche, Sternzeichen im Fokus,
  Liebe & Beziehung, Astro-Wissen, Ritual, Mitmachen, Rückblick); Neu-/Vollmond hat Vorrang.
  Handlungsaufforderung wechselt zwischen App-Funktionen. Qualitätsprüfung ohne KI-Kosten (Längen,
  Hashtags, heikle Versprechen, Links, deutsche Reste) – schwere Befunde → ein Korrekturdurchgang;
  Posts mit Befund gehen erst nach Freigabe raus. Lernt aus der Wirkung (Posts mit vielen Besuchern als
  Vorbild). Automatik schreibt **heute und morgen**. Sprachen im Dashboard wählbar.
- **Zielgruppen** (`research_agent.py`): Recherche-Profile; markierte Profile fließen in den Tagesplan.
- **Bilder & Reels vom Server** (`medien.py`, `reel.py`, `paket.py`): Pillow + ffmpeg (imageio-ffmpeg),
  Schriften in `fonts/` (OFL). Layout/Farbwelt je Format, Sternzeichen-Karten mit Symbolen, Reels mit
  Wort-für-Wort-Texten. Zwischenspeicher in Tabelle `soraya_medien` (21 Tage). Wochenpaket als ZIP.
- **Automatisch posten** (`posten.py`, `meta.py`): Facebook-Seite (Facebook-Login → Seiten-Token) und
  Instagram (Instagram-Business-Login, ohne Verknüpfung mit der Seite). Standard: Englisch,
  Story 09:00 / Feed 12:30 / Reel 19:00 (Wien), „automatisch außer gestoppt“, 3 Versuche, >12 h = verpasst.
  Instagram holt Medien über signierte öffentliche URLs `/oeffentlich/medien/...`.
- **Wirkung** (`wirkung.py`): Statistik aus der Engine, Links pro Post `?q=p<id>`, Bio-Links `bio-ig` usw.
  **Seit 24.10.** vier Unterreiter (Überblick, Posts, Plattformen, Lernen) mit Diagrammen (Reichweite je Plattform,
  Follower-Linien, Trichter gesehen→Link→Gratis-Test→Konto, Formate, Sprachen, Zeiten-Heatmap mit „Übernehmen“ = füllt nur
  das Formular) und „Soraya erkennt“ (bis 5 Hinweise, `auswertung.py`), Post-Schublade. Dev-Flag `DEMO_WENIG=1`.

### Aktueller Stand / offen (Oktober 2026)

- **„Automatisch posten“ hat Attila am 18.10. selbst EINGESCHALTET** (EN, Facebook; Story 06:00, Feed 12:30, Reel 09:00).
  Die **Tagesplan-Automatik** (Reiter „Heute“) war da noch AUS – ohne sie entstehen keine neuen Posts.
  Schalter nur Attila überlassen – **nicht eigenmächtig ein- oder ausschalten**.
- **Schnellstart-Zählung (18.10.):** Gäste wurden beim Berechnen nicht gezählt (nur `app_events` mit Login). Jetzt
  anonymes Ereignis `quickstart_done`; Engine ergänzt `schnellstart_berechnet` und `gratis_tests` (App + Landingpage).
- **Meta-App „Soraya Agent“ ist angelegt (16.10.2026)**, ohne Business-Portfolio, Modus „Entwicklung“
  (reicht fürs Posten auf eigene Konten; App-Review/„Tech-Anbieter“ NICHT nötig und NICHT machen –
  verlangt Unternehmensverifizierung, unumkehrbar). Rechte „Bereit zum Testen“: `pages_show_list`,
  `pages_read_engagement`, `pages_manage_posts` (+ automatisch `business_management`, `public_profile`),
  `instagram_business_basic`, `instagram_business_content_publish`. Redirect-URIs für Facebook und Instagram
  eingetragen. In Railway gesetzt: `META_APP_ID`, `META_APP_SECRET`.
- **Facebook-Seite „Soraya Luxury Astrology“ ist verbunden**, erster Testpost (Feed-Post EN) am 16.10. erfolgreich
  (Text, Bild, Link `?q=p<id>`; auf Facebook wird „Link in bio“ automatisch zu „Link below“).
- **Instagram ist verbunden (19.10.):** früheres Konto `attilazsolt.kovacs` umbenannt in **`soraya.astroguide`**
  (Name „Soraya – Luxury Astro Guide“, Logo, Bio EN, Bio-Link `?q=bio-ig`). `INSTAGRAM_APP_ID`/`INSTAGRAM_APP_SECRET`
  in Railway, Instagram-Tester angenommen, im Dashboard verbunden (Zugang 60 Tage, verlängert sich selbst).
  **Instagram beim automatischen Posten hat Attila am 20.10. selbst EINGESCHALTET** (Posten → Plattformen; Facebook + Instagram).
- **Kanäle (23.10.):** Instagram-Zahlen je Post + Follower in „Wirkung“ (braucht Recht `instagram_business_manage_insights`
  in der Meta-App + Instagram neu verbinden; „Gespeichert“ = 3 Punkte). TikTok mit Zahlen über `video.list`. **LinkedIn**
  (`linkedin.py`, persönliches Profil, Produkte „Sign In with LinkedIn using OpenID Connect“ + „Share on LinkedIn“,
  Railway `LINKEDIN_CLIENT_ID`/`LINKEDIN_CLIENT_SECRET`, Rückruf `/linkedin/rueckruf`, Zugang 60 Tage, eigener Haken
  Standard AUS). **TikTok ist verbunden (23.10.):** Konto `soraya.astroguide`, Entwickler-App „Soraya Agent“ (Organisation
  „Soraya“, **Sandbox**, Login Kit + Content Posting API, Scopes inkl. `video.list` + `user.info.stats`, Railway
  `TIKTOK_ZAHLEN=2`), Haken TikTok von Attila EIN, Modus **Entwurf** (Attila postet in der TikTok-App mit Sound; Direkt
  wäre ohne Audit nur privat). Selbst hochgeladene Videos werden über den Reel-Titel zugeordnet. LinkedIn noch nicht eingerichtet.
- **Design (23.10.):** ruhige Linie überall (Knöpfe 44/42 px, ein Gold-Knopf pro Bereich, kurze Texte + „Mehr lesen“).
  App v45. Tageshoroskop der Engine max. 55 Wörter.
- **Mehr Wirkung (23.10.):** Woche jetzt Mo Deine Woche · Di Mitmachen (Sternzeichen-Check) · Mi Ritual (Herz-Ritual) ·
  Do Astro-Wissen · Fr Ritual · Sa Mitmachen · So Rückblick. Jeder Feed-Post/Reel endet mit einer leichten
  Kommentar-Frage. **2 Reels pro Tag** (zweites aus demselben Claude-Aufruf, Platz `reel2`, Standard 19:30; LinkedIn
  nur erstes). Instagram-Storys werden ~2 h/~20 h nach dem Posten gemessen; nie gemessene Posts zählen nicht als 0.
  Instagram-Zahlen: „Not enough viewers“ und abgelaufene Storys sind KEIN fehlendes Recht.
- **Lernen aus der Wirkung (17.10.):** Punkte je Post (neues Konto 15, geteilt 4, Kommentar 3, Link-Besuch 2,
  Gefällt mir 1); Facebook-Reaktionen werden alle 6 h gemerkt. Tagesplan bekommt die 3 besten Posts (auch aus
  anderen Sprachen) und welche Formate am besten/schwächsten ankommen. Sichtbar unter Wirkung → „Was Soraya daraus lernt“.
- **Selbst-Tests (18.10.):** Jeder Tagesplan wählt einen Hook-Stil (Frage, Mutige Aussage, Neugier-Lücke, Alltags-Szene,
  Sternzeichen direkt, Zahl & Liste) und eine Handlungsaufforderung (`redaktion.selbsttest`, in `meta.hook_stil` /
  `meta.aufforderung`). Nach je 3 gemessenen Posts meist die beste Variante, 20 % Neugier; Aufforderung zählt nach
  Besuchen/Konten. Facebook-Reichweite (Recht `read_insights`, noch nicht in der Meta-App) gibt je 100 erreicht 1 Punkt.
- **Bilder/Reels (18.10.):** Mond mit Oberfläche und Erdschein, Sternennebel, Goldrahmen (`bild-3`); Farb-Emojis auf
  Bildern (`fonts/NotoColorEmoji-Soraya.ttf`, Auszug, OFL); Reels mit wandernden Sternen und Sternschnuppen (`reel-5`).
- **Posts professioneller (18.10.):** Feed-Posts als **Karussell** (Titelbild + 3 Folien + Schlussfolie; Facebook
  Mehrbild-Beitrag, Instagram CAROUSEL), **Serien-Nummer** im Etikett („Folge 12“, `meta.folge`), Hook allein in der
  ersten Zeile + Absätze, **besondere Tage** (`anlaesse.py`: Saisonbeginn, Vollmond-Namen, Feiertage), Uhrzeit-Tipps
  unter Posten. Reels mit eigener Klangfläche (`reel-6`). Freigabe nur bei ernsten Befunden (`redaktion.schwer`),
  Facebook max. 3 Hashtags. Die Tagesplan-Automatik ist seit 18.10. ebenfalls von Attila EINGESCHALTET.
- **TikTok (19.10.):** `tiktok.py` im Agent, nur Reels, eigener Schalter (Standard aus), Modus Entwurf (Posteingang der
  TikTok-App) oder Direkt (öffentlich erst nach TikTok-Audit). Railway: `TIKTOK_CLIENT_KEY`/`TIKTOK_CLIENT_SECRET`,
  Rückruf `/tiktok/rueckruf`. Nutzungsbedingungen-Seiten `nutzungsbedingungen(-en|-hu|-it).html` in soraya-web (für TikTok).
- **Runde 5 (19.10.):** Post-Bilder mit eigenem Aufbau je Format (`bild-4`: Mondphasen-Woche, Umfrage A/B/C bei
  „Mitmachen“, Zitat beim Rückblick, großes Sternzeichen zum Saisonbeginn). Content Studio „Heute“: Zeitleiste
  „Heute geht raus“ + Kasten „Post braucht dich“ (Dashboard rechnet die Sprach-Rotation wie `posten.sprache_fuer()` nach –
  bei Änderungen beide anpassen). App v40: Tagesenergie ein fester Wert pro Tag, Karte „Dein Tag“ oben.
- **Alle 4 Sprachen:** Posten → Sprache „Alle 4 Sprachen im Wechsel“ (Story/Feed/Reel täglich in 3 verschiedenen
  Sprachen, rotiert). Dafür müssen im Tagesplan alle 4 Sprachen angehakt sein (kostet 4 Claude-Aufrufe/Tag statt 1).
  Post-Links tragen `&lang=`, Landingpage und App öffnen in der Sprache des Posts.
- **Mails über Resend sind live (17.10.):** Domain in Resend verifiziert (Region eu-west-1, DNS automatisch über
  Vercel: `send`, `rsend`, `resend._domainkey`). Supabase Custom SMTP: `smtp.resend.com:465`, User `resend`,
  Absender `hallo@sorayaluxuryastroguide.com` / „Soraya“. Vorlagen aus `mail-vorlagen/` eingetragen (Confirm sign up,
  Reset password). Test „Passwort vergessen“ kam im Posteingang an. **„Confirm email“ ist in Supabase EIN** (seit 17.10., von
  Attila eingeschaltet): nach der Registrierung zeigt die App „Bitte E-Mail bestätigen…“, der Link
  `/login?token_hash=…&type=email` bestätigt per `verifyOtp` und öffnet die App; Login vor Bestätigung → Hinweis
  „Bitte bestätige zuerst deine E-Mail…“.
- **Passwort vergessen funktioniert (17.10., getestet):** Supabase URL Configuration: Site URL
  `https://app.sorayaluxuryastroguide.com`, Redirect `https://app.sorayaluxuryastroguide.com/**`. Mail-Links gehen auf
  `/login?token_hash=…&type=recovery` (geräteunabhängig, `verifyOtp`), `/login` zeigt dann „Neues Passwort festlegen“.
- **Statistik ist verbunden (18.10.):** `AGENT_STATS_TOKEN` in beiden Diensten gesetzt, Wirkung zeigt Zahlen
  (30 Tage: 7 neue Konten, 6 aktive Nutzer, Schnellstart oft geöffnet, aber nur 1× berechnet – Absprung prüfen).
- **Google (20.10.):** Search Console als Domain-Property `sorayaluxuryastroguide.com` bestätigt (TXT-Eintrag
  `google-site-verification=…` in Vercel-DNS – **nicht löschen**). Landingpage: `soraya-landing.vercel.app` leitet per
  `vercel.json` auf www um, `robots.txt` + `sitemap.xml` (4 Sprachen), Organisation mit Instagram in den strukturierten Daten.
- Nutzerzahlen (17.10.2026): 8 Konten in Supabase (inkl. Demo und Attilas Testkonten).
- Es fehlt Reichweite. Supabase-Abfragen gehen über den Supabase-MCP (Tabellen u. a. `people`, `analyses`,
  `synastries`, `public_usage(day, kind, n)`, `app_events`).
- Ideen für später: Google-Ads-App-Kampagne (Texte/Bilder liefert der Agent), TikTok-Anbindung,
  Instagram-Insights in die Lernschleife.

## Tests (bisher lokal im Scratchpad, nicht im Repo)

- Agent: pytest gegen eine lokale Postgres (Claude/Meta/Engine als Attrappen) + Playwright-UI-Test
  gegen einen lokalen Dev-Server mit Attrappen. Siehe `tests/` im Repo `Soraya-Agent`.
- Web/Landing: Playwright-Tests mit abgefangenen Supabase-/Engine-Aufrufen; Chromium liegt unter
  `/opt/pw-browsers/chromium` (kann kein H.264 abspielen → Videos über die Datei prüfen).
