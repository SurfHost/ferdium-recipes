"""Vat de inventarisatiebestanden samen tot research/dom-inventaris.md.

    python tools/rapport.py

Leest elke research/inserve-inventaris-*.json en zet er een leesbaar rapport van
neer: waar de verticale ruimte weglekt, welke selectors stabiel genoeg zijn en
welke lagen van de skin daarmee ingevuld kunnen worden.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RESEARCH = ROOT / "research"
TARGET = RESEARCH / "dom-inventaris.md"


def regels(titel: str, kolommen: list[str], rijen: list[list[object]]) -> list[str]:
    if not rijen:
        return [f"**{titel}**: niets gevonden.", ""]
    uit = [f"**{titel}**", "", "| " + " | ".join(kolommen) + " |", "|" + "---|" * len(kolommen)]
    for rij in rijen:
        uit.append("| " + " | ".join(str(c).replace("|", "\\|") for c in rij) + " |")
    uit.append("")
    return uit


def scherm(pad: Path) -> list[str]:
    data = json.loads(pad.read_text(encoding="utf-8"))
    meta, fw, som = data["meta"], data["framework"], data["summary"]

    uit = [
        f"## {pad.stem.replace('inserve-inventaris-', '')}",
        "",
        f"Bron: `{meta['url']}` op {meta['viewport']['w']}x{meta['viewport']['h']}.",
        "",
    ]

    frameworks = [k for k, v in fw.items() if v is True]
    uit += [
        f"Framework: {', '.join(frameworks) if frameworks else 'niets herkend'}. "
        f"Stylesheets: {len(fw['stylesheets'])}. "
        f"CSS-variabelen op root: {len(data['cssVariables'])}.",
        "",
        f"Basis: html {data['typography']['html']['font-size']}, "
        f"body {data['typography']['body']['font-size']} / regelafstand {data['typography']['body']['line-height']}.",
        "",
        f"Vaste balken samen {som.get('stickyHeight', 0)}px hoog. "
        f"Pagina {som['documentHeight']}px in een venster van {som['viewportHeight']}px.",
        "",
    ]

    if som.get("biggestRowGroup"):
        g = som["biggestRowGroup"]
        uit += [
            f"Grootste lijst: {g['rows']} rijen van {g['medianHeight']}px, "
            f"{g['visibleWithoutScrolling']} zichtbaar zonder scrollen, "
            f"inhoud begint op {g.get('contentStartsAt')}px.",
            "",
        ]

    uit += regels(
        "Herhaalde rijen",
        ["selector", "n", "hoogte", "totaal", "celpadding", "regelafstand"],
        [
            [
                f"`{r['selectorRow']}`",
                r["count"],
                f"{r['medianHeight']}px",
                f"{r.get('totalHeight', r['count'] * r['medianHeight'])}px",
                r["cellStyle"]["padding"],
                r["cellStyle"]["line-height"],
            ]
            for r in data["repeatedRows"]
        ],
    )

    census = data.get("census")
    if not census:
        uit += [
            "> Let op: dit bestand komt van de eerste versie van `inventaris.js`. Die keek "
            "alleen naar `tr` en `li`, dus lijsten die uit divs zijn opgebouwd en "
            "scrollcontainers ontbreken hieronder. Draai het script opnieuw voor een "
            "volledig beeld. De cijfers die we daadwerkelijk hebben gebruikt staan in "
            "[meting.md](meting.md).",
            "",
        ]
    if census:
        uit += [
            f"Telling: {census['elementen']} elementen, {census['tabellen']} tabellen met "
            f"{census['tabelrijen']} rijen, {census['lijstitems']} lijstitems. "
            f"Pagina scrolt zelf: {'ja' if census['paginaScrolt'] else 'nee'}. "
            f"Laadstatus tijdens meting: {census['readyState']}.",
            "",
        ]
        if not census["paginaScrolt"]:
            uit += [
                "De pagina scrolt zelf niet, dus de lijst zit in een eigen scrollcontainer.",
                "",
            ]

    uit += regels(
        "Scrollcontainers",
        ["selector", "zichtbaar", "inhoud", "verborgen", "max-height"],
        [
            [f"`{c['selector']}`", f"{c['zichtbaar']}px", f"{c['inhoud']}px", f"{c['verborgen']}px", c["style"]["max-height"]]
            for c in data.get("scrollContainers", [])
        ],
    )

    uit += regels(
        "Vaste en sticky balken",
        ["selector", "positie", "hoogte", "padding"],
        [[f"`{c['selector']}`", c["position"], f"{c['box']['h']}px", c["style"]["padding"]] for c in data["stickyChrome"]],
    )

    uit += regels(
        "Navigatie",
        ["selector", "breedte", "hoogte", "padding", "items"],
        [
            [f"`{n['selector']}`", f"{n['box']['w']}px", f"{n['box']['h']}px", n["style"]["padding"], n["itemCount"]]
            for n in data["navigation"]
        ],
    )

    uit += regels(
        "Onbenutte breedte",
        ["selector", "max-width", "breedte", "onbenut"],
        [
            [f"`{m['selector']}`", m["maxWidth"], f"{m['box']['w']}px", f"{m['unusedWidth']}px"]
            for m in data["maxWidthContainers"]
        ],
    )

    uit += regels(
        "Ruimtevreters bovenin",
        ["selector", "hoogte", "tekens", "padding", "marge"],
        [
            [f"`{e['selector']}`", f"{e['box']['h']}px", e["textLength"], e["style"]["padding"], e["style"]["margin"]]
            for e in data["spaceEaters"][:8]
        ],
    )

    formulier = [
        [naam, f"{v['box']['h']}px", v["style"].get("padding", ""), v["style"].get("font-size", "")]
        for naam, v in data["forms"].items()
        if v
    ]
    uit += regels("Formulierelementen", ["element", "hoogte", "padding", "lettergrootte"], formulier)

    uit += ["**Rijskelet** (tekst vervangen door x-en):", "", "```html"]
    for r in data["repeatedRows"][:2]:
        uit.append(r["rowSkeleton"][:700])
    uit += ["```", ""]

    return uit


def main() -> int:
    bestanden = sorted(RESEARCH.glob("inserve-inventaris-*.json"))
    if not bestanden:
        raise SystemExit("Geen inventarisatiebestanden in research/ gevonden.")

    uit = [
        "# DOM-inventarisatie Inserve",
        "",
        "Gegenereerd met `python tools/rapport.py` uit de bestanden in `research/`.",
        "Niet met de hand aanpassen: draai het script opnieuw na een nieuwe inventarisatie.",
        "",
    ]
    for pad in bestanden:
        uit += scherm(pad)

    tekst = "\n".join(uit)
    TARGET.write_text(tekst, encoding="utf-8", newline="\n")
    print(tekst)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
