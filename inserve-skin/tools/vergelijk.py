"""Vergelijkt twee inventarisaties en laat zien wat de skin oplevert.

Werkwijze:

1. Draai research/inventaris.js op een scherm **zonder** de skin. Zet het
   JSON-bestand in research/.
2. Zet de skin aan, herlaad, draai het script opnieuw. Zet dat bestand in
   research/na/ onder dezelfde naam.
3. `python tools/vergelijk.py`

Zo meet je op de echte portal, met echte data, zonder screenshots te hoeven
vergelijken en zonder dat er iets van je scherm het pand uit hoeft.

Losse bestanden vergelijken kan ook:

    python tools/vergelijk.py voor.json na.json
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RESEARCH = ROOT / "research"
NA = RESEARCH / "na"


def pijl(voor: float | None, na: float | None, kleiner_is_beter: bool = True) -> str:
    """Toont het verschil met een oordeel erbij."""
    if voor in (None, 0) or na is None:
        return "n.v.t."
    verschil = na - voor
    procent = round((na - voor) / voor * 100)
    if verschil == 0:
        return f"{voor} gelijk"
    beter = verschil < 0 if kleiner_is_beter else verschil > 0
    stempel = "winst" if beter else "SLECHTER"
    return f"{voor} > {na}  ({procent:+d}%, {stempel})"


def vergelijk(voor_pad: Path, na_pad: Path) -> list[str]:
    voor = json.loads(voor_pad.read_text(encoding="utf-8"))
    na = json.loads(na_pad.read_text(encoding="utf-8"))

    uit = [f"## {voor_pad.stem.replace('inserve-inventaris-', '')}", ""]

    if voor["meta"]["viewport"] != na["meta"]["viewport"]:
        uit += [
            f"LET OP: verschillende venstergrootte ({voor['meta']['viewport']} tegen "
            f"{na['meta']['viewport']}). De cijfers hieronder zijn dan niet eerlijk.",
            "",
        ]

    v_som, n_som = voor["summary"], na["summary"]
    uit += [
        "| maat | voor > na |",
        "|---|---|",
        f"| paginahoogte | {pijl(v_som['documentHeight'], n_som['documentHeight'])} |",
        f"| vaste balken | {pijl(v_som.get('stickyHeight'), n_som.get('stickyHeight'))} |",
    ]

    v_groep, n_groep = v_som.get("biggestRowGroup"), n_som.get("biggestRowGroup")
    if v_groep and n_groep:
        uit += [
            f"| rijhoogte grootste lijst | {pijl(v_groep['medianHeight'], n_groep['medianHeight'])} |",
            f"| inhoud begint op | {pijl(v_groep.get('contentStartsAt'), n_groep.get('contentStartsAt'))} |",
            "| **rijen zonder scrollen** | "
            + pijl(v_groep["visibleWithoutScrolling"], n_groep["visibleWithoutScrolling"], kleiner_is_beter=False)
            + " |",
        ]
    uit.append("")

    # Rijgroepen koppelen op selector, want de volgorde kan verschillen.
    n_rijen = {r["selectorRow"]: r for r in na["repeatedRows"]}
    regels = []
    for r in voor["repeatedRows"]:
        ander = n_rijen.get(r["selectorRow"])
        if not ander:
            regels.append(f"| `{r['selectorRow']}` | alleen in de voor-meting |")
            continue
        regels.append(f"| `{r['selectorRow']}` | {pijl(r['medianHeight'], ander['medianHeight'])} |")
    if regels:
        uit += ["**Rijhoogtes per lijst**", "", "| selector | voor > na |", "|---|---|", *regels, ""]

    regels = []
    for naam, v in voor["forms"].items():
        n = na["forms"].get(naam)
        if v and n:
            regels.append(f"| {naam} | {pijl(v['box']['h'], n['box']['h'])} |")
    if regels:
        uit += ["**Formulierelementen**", "", "| element | voor > na |", "|---|---|", *regels, ""]

    v_nav = voor["navigation"][0] if voor["navigation"] else None
    n_nav = na["navigation"][0] if na["navigation"] else None
    if v_nav and n_nav:
        uit += [
            "**Navigatie**",
            "",
            f"- hoogte: {pijl(v_nav['box']['h'], n_nav['box']['h'])}",
            f"- breedte: {pijl(v_nav['box']['w'], n_nav['box']['w'])}",
            "",
        ]

    return uit


def main(argv: list[str]) -> int:
    if len(argv) == 2:
        paren = [(Path(argv[0]), Path(argv[1]))]
    else:
        if not NA.exists():
            raise SystemExit(
                f"Map {NA.relative_to(ROOT)} bestaat niet. Zet daar de metingen met skin neer, "
                "onder dezelfde bestandsnaam als die zonder skin."
            )
        paren = []
        for voor in sorted(RESEARCH.glob("inserve-inventaris-*.json")):
            na = NA / voor.name
            if na.exists():
                paren.append((voor, na))
        if not paren:
            raise SystemExit("Geen bestandsparen gevonden om te vergelijken.")

    uit = ["# Meting: wat levert de skin op", ""]
    for voor, na in paren:
        uit += vergelijk(voor, na)

    print("\n".join(uit))
    doel = RESEARCH / "meting.md"
    doel.write_text("\n".join(uit), encoding="utf-8", newline="\n")
    print(f"\nOok weggeschreven naar {doel.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
