# Inserve: compacte skin

De bron van de skin die de Inserve-recipe in [`recipes/inserve`](../recipes/inserve)
gebruikt. Zelfde portal, zelfde functionaliteit, alleen minder witruimte en meer
regels per scherm. Bedoeld voor wie van TOPdesk komt en de standaardweergave van
Inserve te luchtig vindt.

Dezelfde skin is ook los te gebruiken als userstyle in Stylus, en dan is elk
onderdeel apart aan en uit te zetten. Er wordt geen API gebruikt en er gaat geen
data het pand uit: dit is alleen CSS (plus een klein script in Ferdium) die lokaal
draait.

Alle opdrachten hieronder draai je vanuit de map `inserve-skin/`.

**Gemeten op de echte portal:** 30 ticketregels zonder scrollen werden er 41, een
toename van 37 procent. De regelhoogte ging van 34 naar 28px, de vaste ruimte boven
de eerste ticket van 217 naar 154px, en de kaart op een ticketscherm van 618 naar
282px. Volledige meting in [research/meting.md](research/meting.md).

## In Ferdium

Installeren staat in de [README van de repo](../README.md#installation).

De recipe injecteert via `webview.js` twee dingen: `service.css` (Ferdium laadt
die niet vanzelf) en een klein script dat de bericht-iframes donker maakt.
Inserve rendert berichtinhoud namelijk in een eigen iframe waar CSS uit de
hoofdpagina niet binnenkomt; alleen JavaScript kan daar bij. Het icoon is een
plaatshouder, vervang het gerust.

In Ferdium staan de standaardwaarden vast: daar is geen instellingenscherm. Wil je
andere waarden, pas ze aan in de `@var`-regels van `inserve.user.css` en draai
`python tools/build-css.py`. Dat schrijft `recipes/inserve/service.css` opnieuw.

## Installeren in Stylus

Je hebt [Stylus](https://add0n.com/stylus.html) nodig (Chrome, Edge of Firefox).

1. Start de meegeleverde server, zodat Stylus het bestand als usercss herkent:

   ```bash
   python tools/serve.py
   ```

2. Open <http://127.0.0.1:8899/inserve-skin/inserve.user.css>. Stylus toont een
   installatiescherm met alle instellingen erin.
3. Klik op installeren. Klaar, de skin werkt op elk `*.inserve.nl` adres.

Wil je de server niet gebruiken, zet dan in `chrome://extensions` bij Stylus de
optie "Toegang tot bestands-URL's toestaan" aan en open het bestand rechtstreeks
via `file:///`.

Bij een nieuwe versie: installeer opnieuw via dezelfde weg. Je instellingen
blijven bewaard.

## Wat je zelf aan en uit kunt zetten

Dit geldt voor Stylus. Berichten blijven daar wel wit: het donker maken van de
bericht-iframes kan alleen het script in de Ferdium-recipe.

Klik op het Stylus-icoon, dan op het tandwiel bij "Inserve Compact".

| Instelling | Standaard | Wat het doet |
| --- | --- | --- |
| Basis lettergrootte | 15px | De sterkste knop. Inserve staat op 16px en rekent via Bootstrap vrijwel alle padding en marges in rem, dus die krimpen evenredig mee. |
| Ruimte boven en onder tabelrijen | 3px | Celpadding stond op 6,4px. Op 0 wordt het extreem dicht. |
| Regelafstand | 1.35 | Inserve staat op 1.5. Onder de 1.3 wordt het snel onrustig. |
| Breedte van de labelkolom | 130px | Alleen van belang met labels naast de waarde. 130 was net breed genoeg voor "Contactpersoon". |
| Compacte lijsten, filterbalk en labels | aan | Celpadding, vaste rijhoogtes, labels van 25 naar 16px met vaste 12px tekst, en de filterbalk van 53 naar 40px. Ticketregel 34 naar 28px. |
| Kolomkoppen vastzetten | aan | Kop blijft staan tijdens scrollen door een lange lijst. |
| Compacte formulieren en keuzelijsten | aan | Stuurt de afmetingenvariabelen van vue-select en de datumkiezer, plus inputs en knoppen. |
| Compacte kopbalk en paginamarges | aan | Kopbalk 55 naar 44px met de inhoud die meeschuift, paginakop 44 naar 26px, Bootstrap-marges terug, en de lege statusbalk onder de teksteditor weg. Samen 63px minder boven elke lijst. |
| Compacte zijbalk | aan | Menu-items van 45 naar 32px, hele menu van 765 naar 544px. Vergeet de uitklappijl niet: die hield het item in zijn eentje op 40px. |
| Compact ticketscherm | aan | Werkbalk naast het ticket van 440px naar 360px, en krappere kaarten. |
| Labels naast de waarde | aan | Op detailschermen komt de waarde achter het label in plaats van eronder. Veldenblok van 576 naar 264px, hele kaart van 618 naar 282px. |
| Vierkante hoeken, geen slagschaduw | aan | Kaarten 12px afronding en 36px slagschaduw eraf, knoppen 4px, tabbladen 5px, editor 10px. Avatars blijven rond. |
| Eigen achtergrondkleuren (donker thema) | aan | Vervangt de twee grondkleuren van Inserve. Panelen (zijbalk, kaarten, tabellen, editor) worden #111111, ondergrond en invoervelden #151515. Alleen onder `html.dark`, het lichte thema blijft ongemoeid. |
| Achtergrond panelen en menu | #111111 | Was #292929 (en #232323 voor het uitklapmenu van de zijbalk). |
| Achtergrond pagina en velden | #151515 | Was #202020. |
| Randkleur | #232527 | Was rgb(55, 57, 59), gebruikt in 146 regels. Alleen constructieve randen; accentranden van knoppen en validatie blijven ongemoeid. |
| Feedbackwidget verbergen | uit | Verbergt de Featurebase-laag. Dat is ook de knop waarmee je feedback geeft, vandaar standaard uit. |
| Extern RMM-dashboard verbergen | aan | Haalt de cockpit-tegel met de wallchart van systemmonitor.eu.com (N-able) weg, een blok van 1260x554. Het iframe wordt nog wel geladen; wil je dat verkeer ook weg, haal de tegel dan uit je cockpit-indeling in Inserve zelf. |

Werkt iets niet zoals je wilt, zet dan die ene laag uit. De rest blijft staan.

## Wat er onder Inserve zit

Uit de inventarisatie (zie [research/dom-inventaris.md](research/dom-inventaris.md)):

- Vue met CoreUI (Bootstrap 4) en vue-sidebar-menu, 25 stylesheets.
- 186 CSS-variabelen op `:root`, waaronder de complete afmetingenset van
  vue-select (`--vs-min-height: 38px`), van de datumkiezer (`--dp-cell-size: 35px`)
  en een eigen `--ticket-workspace-sidebar-width: 440px`.
- Waar zo'n variabele bestaat stuurt de skin daarop. Dat overleeft een herbouw van
  de markup, in tegenstelling tot een selector op een klasse.
- Er is een donker thema (`html.dark`). Daarom forceert de skin nergens kleuren.

## Kleuren opnieuw uitzoeken

Wijzigt Inserve zijn thema, dan klopt de kleurlaag niet meer. `research/kleuren.js`
scant alle stylesheets en geeft per grondkleur de complete lijst selectors terug,
klaar om in laag 9 van de skin te plakken. Plakken in de console, net als de
inventarisatie hieronder.

## Inventarisatie draaien

1. Open Inserve en ga naar het scherm dat je wilt bekijken.
2. Druk op F12, ga naar het tabblad Console. Typ eerst `allow pasting` en druk op
   enter, anders weigert Chrome het plakken.
3. Plak de volledige inhoud van [`research/inventaris.js`](research/inventaris.js)
   en druk op enter.
4. Er wordt een JSON-bestand gedownload. Zet dat in `research/` en draai:

   ```bash
   python tools/rapport.py
   ```

Het script leest alleen: het klikt niets aan en verstuurt niets. Alle tekst in de
markup die het meeneemt wordt vervangen door x-en en alle attributen die inhoud
kunnen dragen (href, title, value, placeholder, alt, aria-label) worden verwijderd,
zodat er geen klantgegevens in het rapport terechtkomen.

## Meten of de skin echt helpt

Op de echte portal, zonder screenshots te hoeven vergelijken:

1. Draai de inventarisatie op een scherm met de skin **uit**. Bestand in `research/`.
2. Zet de skin aan, herlaad, draai hem opnieuw. Bestand in `research/na/`, onder
   dezelfde naam.
3. ```bash
   python tools/vergelijk.py
   ```

Dat zet rijhoogtes, paginahoogte, vaste balken en het aantal zichtbare rijen naast
elkaar, met per regel een oordeel. Gaat iets omhoog in plaats van omlaag, dan staat
er `SLECHTER` en weet je meteen welke laag je moet bijstellen.

## Meetbank

Voor een snelle controle zonder de productieomgeving:

```bash
python tools/build-css.py
```

```bash
python tools/serve.py
```

De meetbank imiteert een doorsnee portal, meet elk element met en zonder skin en
zet het verschil in een tabel. Handig om te zien of een wijziging de goede kant op
gaat zonder in te loggen.

Let op: dat is de meetbank, niet Inserve. De echte cijfers staan in
[research/meting.md](research/meting.md) en haal je op met `tools/vergelijk.py`.

`research/toggletest.html` controleert los of het aan/uit-mechanisme nog werkt in
je browser. Alleen A en C horen groen te zijn.

## Dode regels opsporen

De skin is doorgemeten door per regel te tellen hoeveel elementen hij raakt, over
de ticketlijst, een ticket, de bedrijvenlijst, een bedrijf en de cockpit. Wat
nergens iets raakte is eruit. Wil je dat herhalen na een Inserve-update, meet dan
zo: haal de selectors uit `recipes/inserve/service.css`, en tel per selector
`document.querySelectorAll(sel).length` terwijl je door de schermen loopt.

Let op bij het opruimen: de lange `:is()`-lijsten in de kleurlaag bevatten
selectors die op de gemeten schermen niets raken (abonnementen, facturen,
zijpanelen, telefoonintegratie). Die komen uit een scan van Inserve's eigen
stylesheet en dekken schermen die simpelweg niet bezocht zijn. Ze kosten alleen
selectortekst en horen te blijven staan.

## Draait er een dark-mode-motor overheen?

Ferdium (en browserextensies zoals Dark Reader) kunnen een donkere modus over een
site heen leggen die alle kleuren **herschrijft**. Op een site die zelf al donker
is levert dat rommel op, en het maakt afstellen onmogelijk: een rand van
`rgb(25, 26, 27)` kwam er in de praktijk uit als `rgb(134, 125, 110)`, vijf keer
lichter en met een warme zweem.

Controleer dat eerst als kleuren niet doen wat de skin zegt. `webview.js` bevat
een diagnosekader dat het aantal DarkReader-stijlblokken toont. In Ferdium zit de
schakelaar onder Instellingen > Weergave, als "Universal" of "Adaptable" dark mode,
en die staat los van de instelling per dienst.

## Onderhoud

De skin raakt Inserve aan op zijn HTML, en die kan bij elke update veranderen.
Daarom:

- Eerst sturen op CSS-variabelen, pas daarna op klassen.
- Klassen alleen van de componentbibliotheken (`vsm--`, `app-header`, `table`),
  nooit met cijfers erin, want die zijn per build anders.
- Bijna alles staat in `:where()`, wat als specificiteit nul telt. Waar we iets
  moeten forceren staat `!important`, en alleen daar.
- Uitzondering: tegen Bootstrap-utilities als `.mt-3` en `.py-2` verlies je met
  `:where()`. Die gebruiken zelf `!important`, en dan wint de hoogste
  specificiteit. Zulke regels staan bewust met echte klassenspecificiteit.
- Zit er een vaste hoogte op iets, zet dan altijd ook `min-height: 0`. Alleen
  `height: auto` laat het element gewoon op zijn oude hoogte staan.
- Kleuren worden nooit geforceerd, zodat het thema van Inserve wint en het donkere
  thema blijft kloppen.
- Elke laag zit in een eigen blok met een eigen vinkje. Breekt er iets na een
  Inserve-update, dan zet je die laag uit en werkt de rest gewoon door.

Aanpassen doe je altijd in `inserve.user.css`. `recipes/inserve/service.css` en
`research/dom-inventaris.md` zijn gegenereerd en worden overschreven.

## Bestanden

- `inserve.user.css`: de bron van de skin, tevens de userstyle voor Stylus
- `tools/`: bouwen, serveren, rapporteren en vergelijken
- `research/`: inventarisatie en metingen waar de skin op gebaseerd is
