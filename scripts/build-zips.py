"""Builds the downloadable archives in dist/.

    python scripts/build-zips.py

Writes one zip per recipe (dist/<id>.zip) and one with all of them
(dist/ferdium-recipes.zip). Every archive holds a folder per recipe, so it can
be extracted straight into Ferdium's recipes/dev folder.
"""

from __future__ import annotations

import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RECIPES = ROOT / "recipes"
DIST = ROOT / "dist"


def recipe_files(recipe: Path) -> list[Path]:
    return sorted(p for p in recipe.rglob("*") if p.is_file())


def write_zip(target: Path, recipes: list[Path]) -> None:
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
        for recipe in recipes:
            for path in recipe_files(recipe):
                archive.write(path, path.relative_to(RECIPES).as_posix())


def main() -> int:
    recipes = sorted(p for p in RECIPES.iterdir() if (p / "package.json").is_file())
    if not recipes:
        raise SystemExit("No recipes found in recipes/.")

    DIST.mkdir(exist_ok=True)
    for old in DIST.glob("*.zip"):
        old.unlink()

    for recipe in recipes:
        manifest = json.loads((recipe / "package.json").read_text(encoding="utf-8"))
        if manifest.get("id") != recipe.name:
            raise SystemExit(f"{recipe.name}: folder name and id in package.json differ.")
        write_zip(DIST / f"{recipe.name}.zip", [recipe])
        print(f"dist/{recipe.name}.zip ({manifest['version']})")

    write_zip(DIST / "ferdium-recipes.zip", recipes)
    print(f"dist/ferdium-recipes.zip ({len(recipes)} recipes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
