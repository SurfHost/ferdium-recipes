# Ferdium recipes

A collection of [Ferdium](https://ferdium.org) recipes for services that are
not in Ferdium's own catalogue.

| Recipe | Service | Address | What it adds |
| --- | --- | --- | --- |
| [`inserve`](recipes/inserve) | [Inserve](https://inserve.nl) PSA | `<name>.inserve.nl` | A compact skin and dark message view, see [inserve-skin](inserve-skin/README.md) (Dutch) |
| [`octoja`](recipes/octoja) | [octoja](https://octoja.com) RMM | `<name>.eu1.octoja.cloud` or your own domain | Badge with open cases and alerts, working Remote Desktop and Terminal popups, copy and paste in the terminal |
| [`kbhost`](recipes/kbhost) | [KBHost](https://kbhost.nl) | fixed | Switches the site's No Sleep toggle off |
| [`dockge`](recipes/dockge) | [Dockge](https://github.com/louislam/dockge) | your own URL | Name and icon |
| [`headscale`](recipes/headscale) | [Headscale](https://github.com/juanfont/headscale) admin interface | your own URL | Name and icon |
| [`topdesk`](recipes/topdesk) | [TOPdesk](https://www.topdesk.com) | `<name>.topdesk.net` | Keeps Ferdium's universal dark mode off, which made TOPdesk very slow. No longer developed. |

## Installation

Ferdium only lists recipes from its own catalogue, so these are installed
locally as custom (dev) recipes. Nothing has to be installed on a server.

1. Download
   [ferdium-recipes.zip](https://github.com/SurfHost/ferdium-recipes/releases/latest/download/ferdium-recipes.zip)
   for all recipes, or a single one from the
   [latest release](https://github.com/SurfHost/ferdium-recipes/releases/latest)
   (`octoja.zip`, `inserve.zip` and so on).
2. In Ferdium, click **+** (add service), open the **Custom services** tab and
   click **Open folder**. That opens the dev recipes folder:
   - **Windows:** `%APPDATA%\Ferdium\recipes\dev\`
   - **Linux:** `~/.config/Ferdium/recipes/dev/`
   - **macOS:** `~/Library/Application Support/Ferdium/recipes/dev/`
3. Extract the zip there. Each recipe gets its own folder, for example
   `recipes/dev/octoja/`.
4. Restart Ferdium.
5. Click **+** again; the recipes are now listed under **Custom services**.
6. Enter the address when the recipe asks for one. For a recipe that takes
   your own URL, enter it in full, e.g. `https://dockge.example.com`.

Every computer that uses a service needs these files, also when your Ferdium
services are synced through an account. To update, extract a newer zip over
the old folders and restart Ferdium.

## Notes per recipe

### octoja

- **Own domain** (a CNAME to your instance): choose the custom server option
  and enter the full URL. Otherwise enter your instance name, e.g. `company`
  for `https://company.eu1.octoja.cloud`.
- **Badge.** The number of open cases plus the number of devices with a
  critical alert, refreshed every minute. Warnings are not counted.
- **Popups.** octoja opens Remote Desktop and Terminal in a popup window and
  keeps track of it. Ferdium replaces `window.open` with a version of its own
  that cannot hand the popup's window handle back to the page, so octoja never
  notices that the popup was closed and will not open it a second time. The
  recipe routes popups back to the browser's own `window.open`. Plain links
  still open in your default browser.
- **Copy and paste.** Ferdium's popup windows have no context menu. In the
  popups, selecting text with the mouse copies it and a right-click pastes,
  like in a terminal. Parts that handle the right-click themselves, such as
  the Remote Desktop view, are left alone.
- **Closing.** The X in the popup's title bar closes the window without
  octoja's "are you sure" question, which Ferdium cannot show.

### kbhost

KBHost keeps the computer awake while a page is open (its No Sleep toggle is
on by default). A Ferdium service is open all day, so the recipe switches the
toggle off after each page load. It can still be switched on by hand.

### headscale

Headscale has no interface of its own; enter the URL of the admin interface
you run next to it, e.g. `https://headscale.example.com/admin/`.

## Development

- `recipes/<id>/` holds one recipe: `package.json`, `index.js`, `webview.js`,
  `icon.svg` and whatever else it loads.
- `python scripts/build-zips.py` builds the archives in `dist/`.
- `python inserve-skin/tools/build-css.py` regenerates
  `recipes/inserve/service.css` from the skin's source.

## License

MIT for the code. Names and logos of the services belong to their owners;
these recipes are not affiliated with them.
