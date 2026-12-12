"""Bouwt de usercss om naar gewone CSS die je overal kunt injecteren.

Stylus doet twee dingen die een gewone browser niet doet: variabelen invullen
en de @-moz-document-wrapper begrijpen. Dit script doet allebei, zodat dezelfde
bron ook bruikbaar is in Ferdium, in een browserextensie of als los stylesheet.

    python tools/build-css.py

Schrijft recipes/inserve/service.css. Draai het opnieuw na elke wijziging in de skin.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "inserve.user.css"
TARGET = ROOT.parent / "recipes" / "inserve" / "service.css"

VAR_LINE = re.compile(
    r"^@var\s+(?P<type>range|checkbox|number|text|color|select)\s+"
    r"(?P<name>\w+)\s+"
    r'"(?P<label>[^"]*)"\s+'
    r"(?P<default>.+?)\s*$"
)


def parse_defaults(header: str) -> dict[str, str]:
    """Haalt de standaardwaarde van elke @var uit de usercss-kop."""
    values: dict[str, str] = {}
    for line in header.splitlines():
        match = VAR_LINE.match(line.strip())
        if not match:
            continue
        name = match["name"]
        raw = match["default"].strip()
        if match["type"] in {"range", "number"}:
            # [15, 11, 18, 1, 'px'] > waarde plus eenheid, of alleen de waarde.
            parts = [p.strip() for p in raw.strip("[]").split(",")]
            unit = parts[4].strip("'\"") if len(parts) > 4 else ""
            values[name] = f"{parts[0]}{unit}"
        else:
            values[name] = raw.strip("'\"")
    return values


def unwrap_document_block(css: str) -> str:
    """Haalt de inhoud uit @-moz-document en zet die een niveau terug."""
    start = css.find("@-moz-document")
    if start == -1:
        return css
    brace = css.index("{", start)
    depth = 0
    for i in range(brace, len(css)):
        if css[i] == "{":
            depth += 1
        elif css[i] == "}":
            depth -= 1
            if depth == 0:
                inner = css[brace + 1 : i]
                break
    else:  # pragma: no cover > zou onbalans in de bron betekenen
        raise SystemExit("Ongebalanceerde accolades in @-moz-document")

    dedented = "\n".join(line[2:] if line.startswith("  ") else line for line in inner.splitlines())
    return (css[:start] + dedented + css[i + 1 :]).strip() + "\n"


def build() -> str:
    css = SOURCE.read_text(encoding="utf-8")

    header_end = css.index("==/UserStyle== */") + len("==/UserStyle== */")
    header, body = css[:header_end], css[header_end:]

    values = parse_defaults(header)
    if not values:
        raise SystemExit("Geen @var-regels gevonden, klopt de kop van de usercss nog?")

    def substitute(match: re.Match[str]) -> str:
        name = match["name"]
        if name not in values:
            raise SystemExit(f"Onbekende variabele in de skin: {name}")
        return values[name]

    body = re.sub(r"/\*\[\[(?P<name>\w+)\]\]\*/", substitute, body)

    # Het versienummer staat op twee plekken: in @version en in de marker die
    # rechtsonder in beeld komt. Die moeten gelijk zijn, anders kijk je straks
    # naar een nummer dat niets zegt.
    versie = re.search(r"@version\s+(\S+)", header)
    marker = re.search(r'content:\s*"skin ([^"]+)"', body)
    if versie and marker and versie.group(1) != marker.group(1):
        raise SystemExit(
            f"Versies lopen uiteen: @version is {versie.group(1)} maar de marker "
            f"zegt {marker.group(1)}. Werk beide bij."
        )

    leftover = re.findall(r"\[\[(\w+)\]\]", body)
    if leftover:
        raise SystemExit(f"Niet vervangen variabelen: {sorted(set(leftover))}")

    banner = (
        "/* Gegenereerd door tools/build-css.py uit inserve.user.css.\n"
        "   Niet met de hand aanpassen: wijzig de bron en draai het script opnieuw.\n"
        f"   Standaardwaarden: {', '.join(f'{k}={v}' for k, v in values.items())} */\n\n"
    )
    return banner + unwrap_document_block(body.strip())


def main() -> int:
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    TARGET.write_text(build(), encoding="utf-8", newline="\n")
    print(f"{TARGET.relative_to(ROOT.parent).as_posix()} geschreven ({TARGET.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
