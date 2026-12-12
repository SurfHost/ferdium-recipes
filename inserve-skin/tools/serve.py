"""Serveert de repo op http://127.0.0.1:8899 voor de meetbank.

    python tools/serve.py

De meetbank moet recipes/inserve/service.css kunnen ophalen, dus de server draait vanaf
de repo-root en niet vanuit research/. Stop hem met Ctrl+C.

Met --no-open blijft de browser dicht, handig als je alleen wilt serveren.
"""

from __future__ import annotations

import functools
import http.server
import socketserver
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
PORT = 8899
PAGINA = f"http://127.0.0.1:{PORT}/inserve-skin/research/meetbank.html"


class StilleHandler(http.server.SimpleHTTPRequestHandler):
    """Zelfde als de standaardhandler, maar zonder cache zodat een herbouwde
    service.css meteen zichtbaar is na een herlaadactie."""

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        # Zodat de skin ook rechtstreeks vanaf een geopende Inserve-pagina op te
        # halen is tijdens het finetunen. Alleen lokaal, alleen leesverkeer.
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        super().end_headers()

    def do_OPTIONS(self) -> None:  # noqa: N802 > naam is voorgeschreven door de basisklasse
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.end_headers()


class Server(socketserver.TCPServer):
    # Zonder dit blijft de poort na Ctrl+C nog even bezet en faalt de volgende start.
    allow_reuse_address = True


def main() -> None:
    handler = functools.partial(StilleHandler, directory=str(ROOT))
    try:
        httpd = Server(("127.0.0.1", PORT), handler)
    except OSError as fout:
        raise SystemExit(
            f"Poort {PORT} is al bezet ({fout}). Draait er nog een meetbank? "
            "Sluit die eerst, of pas PORT aan bovenin dit bestand."
        ) from fout

    with httpd:
        print(f"Meetbank: {PAGINA}")
        print("Stoppen met Ctrl+C")
        if "--no-open" not in sys.argv:
            webbrowser.open(PAGINA)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nGestopt.")


if __name__ == "__main__":
    main()
