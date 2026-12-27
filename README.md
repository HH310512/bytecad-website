# ByteCAD.eu

Broncode van de website van ByteCAD, een programma van Byte Company. Statische site zonder build-stap.

## Bestanden

| Bestand | Wat het is |
|---|---|
| `index.html` | Homepage |
| `contact.html` | Contactformulier en aanmelden voor updates |
| `privacy.html` | Privacyverklaring |
| `404.html` | Pagina voor adressen die niet bestaan |
| `css/style.css` | Huisstijl en opmaak |
| `js/config.js` | Instellingen: Formspree-endpoint per formulier en knoppen per editie |
| `js/main.js` | Menu (met oplichtend item bij het scrollen), formulieren en knoppen per editie |
| `js/opbouw.js` | Scroll-effect in de hero |
| `assets/img/` | Afbeeldingen, beeldmerk en favicon |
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

**Formulieren.** Er zijn twee formulieren, die allebei via Formspree versturen. Het feedbackformulier staat op de homepage (`index.html#feedback`). Het contactformulier staat in `contact.html`; daar melden bezoekers zich ook aan voor updates. De endpoints staan in `js/config.js` bij `formspree.feedback` en `formspree.contact`. Het attribuut `data-formulier` bepaalt welk endpoint een formulier gebruikt. Zonder geldig endpoint verschijnt dat formulier niet. Zonder JavaScript ziet de bezoeker alleen de vraag om JavaScript aan te zetten. Verander je de velden of de dienst, werk dan ook `privacy.html` bij.

**Download van ByteCAD Free.** De downloadknop staat in het vlak van Free. De link staat in `js/config.js` bij `free` en wijst naar het bestand `bytecad-free.html` in de nieuwste release op GitHub. Zet bij elke release een bestand met precies die naam, dan blijft de link werken. Verandert de grootte flink, pas dan "ongeveer 40 MB" aan in `index.html`.

**Koopknop voor Pro toevoegen.** Vul in `js/config.js` bij `pro` een `url` in. De knop verschijnt in het vlak van Pro. Pas dan ook de status in de hero, "Prijs en voorwaarden volgen", de toelichting onder de tabel en de veelgestelde vragen aan.

**Schermafbeelding plaatsen.** Zet het bestand in `assets/img/` en voeg in `index.html` toe:

```html
<img class="schermbeeld" src="assets/img/naam.webp" alt="Beschrijving" width="1600" height="900" loading="lazy">
```

Gebruik WebP van 1600 pixels breed in de verhouding 16:9.

**Scroll-effect in de hero.** `js/opbouw.js` toont 77 beelden uit `assets/img/opbouw/`: `klein` (1080 px) voor telefoons, `midden` (1200 px) voor gewone schermen en `groot` (1800 px) voor Retina- en andere scherpe schermen. Elke bezoeker laadt één reeks. Lichte computers krijgen nooit `groot`. Tussen twee beelden in vloeien ze in elkaar over; haalt een apparaat dat niet, dan stopt het overvloeien vanzelf. Hoe lang je scrolt, bepaalt de hoogte van `.beweegt .hero-loop` in `css/style.css`. Ze komen uit de tijdlijn van het voorbeeldmodel in ByteCAD. De teksten van de zes stappen staan in `index.html`; bij welk beeld een stap begint, staat bovenin `js/opbouw.js`. Wie op zijn apparaat minder beweging of databesparing heeft ingesteld, ziet alleen het eindbeeld (beeld 76).

**Privacyverklaring wijzigen.** Pas in `privacy.html` ook de datum bij "Laatst bijgewerkt" aan, en `lastmod` in `sitemap.xml`.

## Huisstijl in het kort

- De kleuren staan als CSS-variabelen bovenin `css/style.css`.
- Mint (`--mint`) nooit als tekstkleur op een lichte achtergrond. Gebruik daar `--mint-dark`.
- Het groen van het beeldmerk is alleen voor het beeldmerk.
- Systeemlettertypen: er worden geen fonts geladen.
