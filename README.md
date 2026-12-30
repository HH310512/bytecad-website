# ByteCAD.eu

Broncode van de website van ByteCAD, een programma van Byte Company. Statische site zonder build-stap.

## Bestanden

| Bestand | Wat het is |
|---|---|
| `index.html` | Homepage |
| `contact.html` | Contactformulier en aanmelden voor updates |
| `privacy.html` | Privacyverklaring |
| `en/` | Dezelfde drie pagina's in het Engels |
| `404.html` | Pagina voor adressen die niet bestaan, Engels als het adres met `/en/` begint |
| `css/style.css` | Huisstijl en opmaak |
| `js/config.js` | Instellingen: Formspree-endpoint per formulier en adressen van de knoppen per taal |
| `js/main.js` | Menu (met oplichtend item bij het scrollen), melding over de Engelse versie, knoppen en formulieren, met de teksten in beide talen |
| `js/opbouw.js` | Scroll-effect in de hero |
| `assets/img/` | Afbeeldingen, beeldmerk en favicon |
| `assets/img/en/` | Afbeeldingen met Engelse tekst in beeld, met dezelfde bestandsnaam als de Nederlandse |
| `assets/video/` | Video's (nog leeg) |
| `robots.txt` | Instructies voor zoekmachines |
| `sitemap.xml` | Pagina's voor zoekmachines |

## Lokaal bekijken

Start in deze map een lokale server en open `http://localhost:8000`:

```sh
python3 -m http.server 8000
```

`404.html` gebruikt adressen vanaf de hoofdmap (`/css/style.css`), omdat GitHub Pages die pagina op elk adres kan tonen. Open je het bestand rechtstreeks, dan ontbreekt de opmaak.

## Aanpassen

**Twee talen.** Voer elke tekstwijziging door in het Nederlands en in het Engels: `index.html` en `en/index.html`, `contact.html` en `en/contact.html`, `privacy.html` en `en/privacy.html`. Meldingen van de formulieren staan voor beide talen bovenin `js/main.js`, de teksten van `404.html` in dat bestand zelf (`data-en`). De pagina's delen de CSS en JavaScript, en de id's van de secties zijn gelijk. Komt er een pagina bij, zet dan op beide versies de taalknop, `canonical` en `hreflang`, en neem ze op in `sitemap.xml`.

**Melding over de Engelse versie.** Is de voorkeurstaal van de browser niet Nederlands, dan toont `js/main.js` op de Nederlandse pagina's een balk met een link naar de Engelse versie. Sluiten wordt onthouden in `localStorage` (`engelse-melding-gesloten`). Bezoekers worden nooit automatisch doorgestuurd.

**Formulieren.** Er zijn twee formulieren, die allebei via Formspree versturen. Het feedbackformulier staat op de homepage (`index.html#feedback`). De Engelse formulieren gebruiken dezelfde endpoints; hun onderwerp eindigt op "(EN)". Het contactformulier staat in `contact.html`; daar melden bezoekers zich ook aan voor updates. De endpoints staan in `js/config.js` bij `formspree.feedback` en `formspree.contact`. Het attribuut `data-formulier` bepaalt welk endpoint een formulier gebruikt. Zonder geldig endpoint verschijnt dat formulier niet. Zonder JavaScript ziet de bezoeker alleen de vraag om JavaScript aan te zetten. Verander je de velden of de dienst, werk dan ook `privacy.html` bij.

**Proberen, downloaden en oefeningen.** De adressen staan per taal in `js/config.js` bij `links`. Elke knop met `data-link` krijgt daar zijn adres vandaan; zonder adres blijft de knop weg.

- `proberen` opent ByteCAD in een nieuw tabblad. Tot en met 760 px breed is deze knop verborgen.
- `download` wijst naar `bytecad-free.html` (Nederlands) en `bytecad-free-en.html` (Engels) in de nieuwste release op GitHub. Zet bij elke release beide bestanden met precies die naam, dan blijven de links werken. Onder de knoppen staat dat de download ongeveer 50 MB is. Wordt een bestand groter dan 55 MB, pas die tekst dan aan.
- `oefeningen` wijst naar `bytecad-oefenbestanden.zip` (Nederlands) en `bytecad-exercise-files.zip` (Engels) in de nieuwste release op GitHub. Voeg beide zips bij elke nieuwe release opnieuw toe, met precies die naam: de link gaat naar de nieuwste release en werkt niet als ze daar ontbreken. Op de knop staat dat de zip 2,4 MB is; pas die tekst aan als de grootte verandert. Zonder adres verdwijnt het lichtgroene blok onder Free en Pro.

**Handleiding.** De handleiding zit in ByteCAD zelf, achter het vraagteken rechtsboven, en is geen losse download. De tekst daarover staat onder de knoppen in het vlak van Free, in `index.html` en `en/index.html`.

**Broncode van Open CASCADE.** Bij de veelgestelde vraag over de techniek staat dat de broncode bij de nieuwste release zit, in `ByteCAD_Kernbronnen_7.6.2.zip`. Voeg die zip dus bij elke nieuwe release toe. Verandert de versie van Open CASCADE, controleer dan of deze zin en de naam van de zip nog kloppen, in `index.html` en `en/index.html`. De naam van de zip is ook een directe downloadlink: verandert die naam, pas dan ook het adres van de link aan.

**Koopknop voor Pro toevoegen.** Vul in `js/config.js` bij `pro` een adres in, per taal. De knop verschijnt in het vlak van Pro. Pas dan ook de status in de hero, "Prijs en voorwaarden volgen", de toelichting onder de tabel en de veelgestelde vragen aan.

**Schermafbeelding plaatsen.** Zet het bestand in `assets/img/` en voeg in `index.html` toe:

```html
<img class="schermbeeld" src="assets/img/naam.webp" alt="Beschrijving" width="1600" height="900" loading="lazy">
```

Gebruik WebP van 1600 pixels breed in de verhouding 16:9.

**Scroll-effect in de hero.** `js/opbouw.js` toont 77 beelden uit `assets/img/opbouw/`: `klein` (1080 px) voor telefoons, `midden` (1200 px) voor gewone schermen en `groot` (1800 px) voor Retina- en andere scherpe schermen. Elke bezoeker laadt één reeks. Lichte computers krijgen nooit `groot`. Tussen twee beelden in vloeien ze in elkaar over; haalt een apparaat dat niet, dan stopt het overvloeien vanzelf. Hoe lang je scrolt, bepaalt de hoogte van `.beweegt .hero-loop` in `css/style.css`. Ze komen uit de tijdlijn van het voorbeeldmodel in ByteCAD. De teksten van de zes stappen staan in `index.html` en `en/index.html`; bij welk beeld een stap begint, staat bovenin `js/opbouw.js`. Wie op zijn apparaat minder beweging of databesparing heeft ingesteld, ziet alleen het eindbeeld (beeld 76).

**Privacyverklaring wijzigen.** Pas in `privacy.html` en `en/privacy.html` ook de datum bij "Laatst bijgewerkt" aan, en `lastmod` in `sitemap.xml`.

## Huisstijl in het kort

- De kleuren staan als CSS-variabelen bovenin `css/style.css`.
- Mint (`--mint`) nooit als tekstkleur op een lichte achtergrond. Gebruik daar `--mint-dark`.
- Het groen van het beeldmerk is alleen voor het beeldmerk.
- Systeemlettertypen: er worden geen fonts geladen.
