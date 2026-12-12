# Meting op de echte portal

Gemeten op 25 augustus 2026 in `demo.inserve.nl`, donker thema,
venster 1073x1269. De skin is live geinjecteerd en per laag afgesteld, waarna
elk element opnieuw is opgemeten.

## Ticketlijst

| onderdeel | zonder skin | met skin | verschil |
| --- | --- | --- | --- |
| ticketregel | 34px | 28px | -18% |
| filterbalk boven de kolommen | 53px | 40px | -25% |
| kopbalk | 55px | 44px | -20% |
| paginakop met titel en acties | 44px | 26px | -41% |
| werkbalk boven de tabel | 44px | 37px | -16% |
| vaste ruimte boven de eerste ticket | 217px | 154px | -29% |
| menu-item zijbalk (ingeklapt) | 45px | 26px | -42% |
| zijbalkmenu totaal (17 items) | 765px | 442px | -42% |
| **ticketregels zonder scrollen** | **30** | **41** | **+37%** |

## Ticketscherm

| onderdeel | zonder skin | met skin | verschil |
| --- | --- | --- | --- |
| veldenblok met labels en waarden | 576px | 264px | -54% |
| hele kaart | 618px | 282px | -54% |
| keuzelijst bij het wijzigen van een veld | 38px | 22px | -42% |
| sprong in de regelhoogte bij openen | 5px | 1px | |
| statusbalk onder de teksteditor | 25px | 0px | weg |

## Wat de winst maakte

Op volgorde van opbrengst:

1. **Labels naast de waarde.** Elk veld op een detailscherm is een `div` met een
   `strong` als label en de waarde in een `div` eronder. Als grid met twee kolommen
   komen ze naast elkaar, en dat halveerde de kaart.
2. **Labels (`.badge`) van 25px naar 16px.** Die zaten met 6,3px padding in de
   cellen en rekten de hele rij op.
3. **De vaste ruimte boven de lijst.** Kopbalk 55 naar 44, paginakop 44 naar 26
   (die had een `min-height` van 44px terwijl de inhoud 26px is), en de
   Bootstrap-marges `mt-3`, `py-2` en `mb-3` teruggebracht.
4. **De filterbalk.** De keuzelijsten stonden op `--vs-min-height: 38px`, de
   knoppen hadden een `min-height` die pas wegging toen we die expliciet op 0
   zetten. `height: auto` alleen was niet genoeg.
5. **De zijbalk.** Padding, icoon, regelafstand en de uitklappijl. Die pijl was
   30px hoog en hield in zijn eentje het hele item op 40px.

## Kleuren

Op verzoek aangepast in het donkere thema, na een scan van alle 65 regels die de
grondkleuren zetten:

| oude kleur | waar | nieuw |
| --- | --- | --- |
| #292929 | zijbalk, kaarten, tabellen, editor, meldingenpaneel | #111111 |
| #232323 | uitklapmenu en knop van de zijbalk | #111111 |
| #202020 | pagina, kopbalk, invoervelden, uitklaplijsten | #151515 |
| rgb(55,57,59) | randen (146 regels) | #232527 |

Panelen zijn daarmee donkerder dan de pagina eromheen. Accentranden van knoppen
en validatie zijn ongemoeid gebleven.

## Vier dingen die niet werkten zoals verwacht

- **`:where()` verliest van Bootstrap-utilities.** `.mt-3` en `.py-2` gebruiken
  zelf `!important`. Bij twee keer `!important` wint de hoogste specificiteit, en
  `:where()` telt als nul. Die regels staan nu bewust zonder `:where()`.
- **`height: auto !important` is niet genoeg** zolang er een `min-height` staat.
  Kost je zo 12px per element.
- **`[class*="toggle"]` als uitzondering** sluit ook elke Bootstrap
  `dropdown-toggle` uit, waardoor alle knoppen rond bleven terwijl de rest al
  vierkant was.
- **De icoonbreedte in de zijbalk** bepaalt waar de titeltekst begint. Die 30px
  valt in de ingeklapte balk precies samen met de rechterrand; maak je het icoon
  smaller, dan piept de eerste letter van elk menu-item eronder vandaan.

## Valstrik bij het nameten

Invoervelden hebben `transition: border-color 0.15s`. Een lopende transitie
overschrijft alles, ook een inline `!important`, en in een tabblad dat niet in
beeld staat lopen animatieframes niet. De transitie start dan wel maar loopt nooit
af, en je meet eeuwig de oude waarde terwijl je regel gewoon klopt. Zet bij het
meten van kleuren tijdelijk `transition: none` op alles. Voor hoogtes en breedtes
speelt dit niet, die worden synchroon herberekend.

## Nog open

De filterbalk blijft op 40px hangen terwijl de losse besturingselementen erin
22 tot 26px zijn. Er zit nog een element van circa 34px in dat we niet hebben
teruggevonden. Goed voor 7px, oftewel een kwart ticketregel.
