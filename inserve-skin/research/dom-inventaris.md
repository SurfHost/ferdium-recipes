# DOM-inventarisatie Inserve

Gegenereerd met `python tools/rapport.py` uit de bestanden in `research/`.
Niet met de hand aanpassen: draai het script opnieuw na een nieuwe inventarisatie.

## companies-2

Bron: `https://demo.inserve.nl/companies/2` op 1555x1307.

Framework: vue, tailwindish, bootstrapish. Stylesheets: 25. CSS-variabelen op root: 186.

Basis: html 16px, body 14px / regelafstand 21px.

Vaste balken samen 1362px hoog. Pagina 1307px in een venster van 1307px.

Grootste lijst: 17 rijen van 45px, 17 zichtbaar zonder scrollen, inhoud begint op 55px.

**Herhaalde rijen**

| selector | n | hoogte | totaal | celpadding | regelafstand |
|---|---|---|---|---|---|
| `div.vsm--scroll > ul.vsm--menu > li.vsm--item` | 17 | 45px | 765px | 0px | 21px |
| `table.table > tbody > tr` | 15 | 70px | 1050px | 6.4px | 21px |

> Let op: dit bestand komt van de eerste versie van `inventaris.js`. Die keek alleen naar `tr` en `li`, dus lijsten die uit divs zijn opgebouwd en scrollcontainers ontbreken hieronder. Draai het script opnieuw voor een volledig beeld. De cijfers die we daadwerkelijk hebben gebruikt staan in [meting.md](meting.md).

**Scrollcontainers**: niets gevonden.

**Vaste en sticky balken**

| selector | positie | hoogte | padding |
|---|---|---|---|
| `#app > div.app.header-fixed > header.new-header.app-header.d-flex` | fixed | 55px | 0px |
| `html.dark > body > div[data-featurebase-widget=""]` | fixed | 1307px | 0px |

**Navigatie**

| selector | breedte | hoogte | padding | items |
|---|---|---|---|---|
| `#app > div.app.header-fixed > header.new-header.app-header.d-flex` | 1540px | 55px | 0px | 32 |

**Onbenutte breedte**

| selector | max-width | breedte | onbenut |
|---|---|---|---|
| `div.app.header-fixed > div.app-body > div.v-sidebar-menu.vsm_expanded` | 200px | 200px | 1355px |
| `html.dark > body > div[data-featurebase-widget=""]` | 360px | 360px | 1195px |

**Ruimtevreters bovenin**

| selector | hoogte | tekens | padding | marge |
|---|---|---|---|---|
| `div.app.header-fixed > header.new-header.app-header.d-flex > div.logo-container` | 55px | 0 | 0px | 0px |
| `header.new-header.app-header.d-flex > div.logo-container > a.navbar-brand` | 55px | 0 | 0px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 7 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 7 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 5 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 5 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 8 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 15 | 5px 15px | 0px |

**Formulierelementen**

| element | hoogte | padding | lettergrootte |
|---|---|---|---|
| input | 28px | 4px 8px | 12.25px |
| button | 26px | 4px 8px | 12.25px |
| label | 0px |  | 14px |

**Rijskelet** (tekst vervangen door x-en):

```html
<li class="vsm--item"><a class="vsm--link vsm--link_level-1"><!----><i class="vsm--icon fa fa-list"></i><div class="vsm--title"><span>xxxxxxxxx</span><!----><div class="vsm--arrow"><span class="vsm--arrow_default"></span></div></div></a><!----></li>
<tr><th>xxxxxxxxxx</th><td data-copyable-cell="true" data-copy-value="Nee"><div class="model-detail-cell-inner"><div class="model-detail-cell-content"><span><span class="badge badge-danger">xxx</span></span></div><button type="button" class="model-detail-copy-button"><i class="far fa-copy"></i></button></div></td></tr>
```

## tickets-8

Bron: `https://demo.inserve.nl/tickets/8` op 1555x1307.

Framework: vue, tailwindish, bootstrapish. Stylesheets: 25. CSS-variabelen op root: 186.

Basis: html 16px, body 14px / regelafstand 21px.

Vaste balken samen 1362px hoog. Pagina 1307px in een venster van 1307px.

Grootste lijst: 17 rijen van 45px, 17 zichtbaar zonder scrollen, inhoud begint op 55px.

**Herhaalde rijen**

| selector | n | hoogte | totaal | celpadding | regelafstand |
|---|---|---|---|---|---|
| `div.vsm--scroll > ul.vsm--menu > li.vsm--item` | 17 | 45px | 765px | 0px | 21px |

> Let op: dit bestand komt van de eerste versie van `inventaris.js`. Die keek alleen naar `tr` en `li`, dus lijsten die uit divs zijn opgebouwd en scrollcontainers ontbreken hieronder. Draai het script opnieuw voor een volledig beeld. De cijfers die we daadwerkelijk hebben gebruikt staan in [meting.md](meting.md).

**Scrollcontainers**: niets gevonden.

**Vaste en sticky balken**

| selector | positie | hoogte | padding |
|---|---|---|---|
| `#app > div.app.header-fixed > header.new-header.app-header.d-flex` | fixed | 55px | 0px |
| `html.dark > body > div[data-featurebase-widget=""]` | fixed | 1307px | 0px |

**Navigatie**

| selector | breedte | hoogte | padding | items |
|---|---|---|---|---|
| `#app > div.app.header-fixed > header.new-header.app-header.d-flex` | 1540px | 55px | 0px | 32 |

**Onbenutte breedte**

| selector | max-width | breedte | onbenut |
|---|---|---|---|
| `div.app.header-fixed > div.app-body > div.v-sidebar-menu.vsm_expanded` | 200px | 200px | 1355px |
| `html.dark > body > div[data-featurebase-widget=""]` | 360px | 360px | 1195px |

**Ruimtevreters bovenin**

| selector | hoogte | tekens | padding | marge |
|---|---|---|---|---|
| `div.app.header-fixed > header.new-header.app-header.d-flex > div.logo-container` | 55px | 0 | 0px | 0px |
| `header.new-header.app-header.d-flex > div.logo-container > a.navbar-brand` | 55px | 0 | 0px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 7 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link.vsm--link_active` | 45px | 7 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 5 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 5 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 8 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 15 | 5px 15px | 0px |

**Formulierelementen**

| element | hoogte | padding | lettergrootte |
|---|---|---|---|
| input | 21px | 0px | 14px |
| select | 35px | 6px 28px 6px 12px | 14px |
| textarea | 0px | 2px | 14px |
| button | 26px | 4px 8px | 12.25px |
| label | 0px |  | 14px |

**Rijskelet** (tekst vervangen door x-en):

```html
<li class="vsm--item"><a class="vsm--link vsm--link_level-1"><!----><i class="vsm--icon fa fa-list"></i><div class="vsm--title"><span>xxxxxxxxx</span><!----><div class="vsm--arrow"><span class="vsm--arrow_default"></span></div></div></a><!----></li>
```

## tickets

Bron: `https://demo.inserve.nl/tickets` op 1555x1307.

Framework: vue, tailwindish, bootstrapish. Stylesheets: 25. CSS-variabelen op root: 186.

Basis: html 16px, body 14px / regelafstand 21px.

Vaste balken samen 1362px hoog. Pagina 1307px in een venster van 1307px.

Grootste lijst: 17 rijen van 45px, 17 zichtbaar zonder scrollen, inhoud begint op 55px.

**Herhaalde rijen**

| selector | n | hoogte | totaal | celpadding | regelafstand |
|---|---|---|---|---|---|
| `div.vsm--scroll > ul.vsm--menu > li.vsm--item` | 17 | 45px | 765px | 0px | 21px |

> Let op: dit bestand komt van de eerste versie van `inventaris.js`. Die keek alleen naar `tr` en `li`, dus lijsten die uit divs zijn opgebouwd en scrollcontainers ontbreken hieronder. Draai het script opnieuw voor een volledig beeld. De cijfers die we daadwerkelijk hebben gebruikt staan in [meting.md](meting.md).

**Scrollcontainers**: niets gevonden.

**Vaste en sticky balken**

| selector | positie | hoogte | padding |
|---|---|---|---|
| `#app > div.app.header-fixed > header.new-header.app-header.d-flex` | fixed | 55px | 0px |
| `html.dark > body > div[data-featurebase-widget=""]` | fixed | 1307px | 0px |

**Navigatie**

| selector | breedte | hoogte | padding | items |
|---|---|---|---|---|
| `#app > div.app.header-fixed > header.new-header.app-header.d-flex` | 1540px | 55px | 0px | 32 |

**Onbenutte breedte**

| selector | max-width | breedte | onbenut |
|---|---|---|---|
| `div.app.header-fixed > div.app-body > div.v-sidebar-menu.vsm_expanded` | 200px | 200px | 1355px |
| `html.dark > body > div[data-featurebase-widget=""]` | 360px | 360px | 1195px |

**Ruimtevreters bovenin**

| selector | hoogte | tekens | padding | marge |
|---|---|---|---|---|
| `div.app.header-fixed > header.new-header.app-header.d-flex > div.logo-container` | 55px | 0 | 0px | 0px |
| `header.new-header.app-header.d-flex > div.logo-container > a.navbar-brand` | 55px | 0 | 0px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 7 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link.vsm--link_active` | 45px | 7 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 5 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 5 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 8 | 5px 15px | 0px |
| `ul.vsm--menu > li.vsm--item > a.vsm--link` | 45px | 15 | 5px 15px | 0px |

**Formulierelementen**

| element | hoogte | padding | lettergrootte |
|---|---|---|---|
| input | 13px | 0px | 14px |
| select | 35px | 6px 28px 6px 12px | 14px |
| button | 26px | 4px 8px | 12.25px |
| label | 0px |  | 14px |

**Rijskelet** (tekst vervangen door x-en):

```html
<li class="vsm--item"><a class="vsm--link vsm--link_level-1"><!----><i class="vsm--icon fa fa-list"></i><div class="vsm--title"><span>xxxxxxxxx</span><!----><div class="vsm--arrow"><span class="vsm--arrow_default"></span></div></div></a><!----></li>
```
