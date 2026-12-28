# Noche 2027 · Playa

A pixel-art New Year's countdown set on a quiet beach at night. It shows a live countdown and the current time in Costa Rica while a canvas-rendered scene plays with waves, moonlight, fireworks, and a campfire. When the countdown reaches zero, the page switches to a `¡Feliz 2027!` celebration and launches extra fireworks.

## Preview

<!-- Add screenshots here when available, for example:
![Desktop preview](docs/screenshots/desktop.png)
![Mobile preview](docs/screenshots/mobile.png)
-->

## Features

- Live countdown to January 1, 2027 at midnight, Costa Rica time (UTC−06:00).
- Live clock formatted for the `America/Costa_Rica` time zone.
- Animated pixel-art beach drawn on `<canvas>`: waves and foam, moon reflection, twinkling lights, rising rockets, four firework styles (`radial`, `willow`, `ring`, `crys`), and a flickering campfire.
- Finale at zero: hides the countdown, shows the New Year message, and adds four extra fireworks.
- Responsive layout for phones, tablets, and widescreen displays, plus a fullscreen button where the browser supports it.
- Respects `prefers-reduced-motion` by rendering a static scene.
- No frameworks, no packages, and no build step.

## Built with

- **HTML5** for the page structure and copy.
- **CSS3** with custom properties, media queries, and fluid `clamp()` sizing.
- **Vanilla JavaScript** for rendering, timing, and UI:
  - Canvas 2D API
  - `Intl.DateTimeFormat` for the time zone clock
  - Fullscreen API, `ResizeObserver`, and `matchMedia`
- **Google Fonts**: Silkscreen and Space Grotesk.
- **Embedded PNG data URIs** for the pixel-art layers.

## Getting started

No installation or build is required.

```bash
git clone https://github.com/<your-user>/<your-repo>.git
cd <your-repo>
```

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

The page loads Silkscreen and Space Grotesk from Google Fonts, so an internet connection is needed for the intended typography. Without it, the CSS falls back to system fonts. To publish the site, serve the project root from any static host (for example, GitHub Pages); there is nothing to compile.

### Preview the New Year finale

Add `?demo=<seconds>` to the URL to test the countdown without waiting for New Year's Eve:

```text
http://localhost:8000/?demo=10
```

This replaces the target date with `now + 10 seconds`. Refresh the page to replay the finale. Without the parameter (or with `?demo=0`), the real target date is used.

## Project structure

```text
.
├── index.html            # Page markup, visible copy, and accessible labels
├── noche2027-playa.css   # Design tokens, shared components, and base responsive rules
├── pagina.css            # Page layout and responsive overrides
├── escena-datos.js       # Pixel-art layers and scene configuration (embedded PNGs)
└── main.js               # Canvas renderer, countdown, clock, and fullscreen control
```

## Customizing the page

### 1. Change the country, time zone, and countdown target

Edit these lines in `main.js` (currently around lines 137–139):

```js
const demo = Number(new URLSearchParams(location.search).get('demo'));
const meta = demo > 0 ? Date.now() + demo * 1000 : Date.parse('2027-01-01T00:00:00-06:00');
const reloj = new Intl.DateTimeFormat('es-CR', { timeZone: 'America/Costa_Rica', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
```

For Spain, for example:

```js
const demo = Number(new URLSearchParams(location.search).get('demo'));
const meta = demo > 0 ? Date.now() + demo * 1000 : Date.parse('2027-01-01T00:00:00+01:00');
const reloj = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
```

- `timeZone` takes an IANA time zone name, such as `Europe/Madrid` or `America/New_York`. It controls the clock display only.
- `Date.parse(...)` sets the exact moment when the countdown reaches zero. It is an absolute timestamp, independent of the visitor's device time zone, so every visitor sees zero at the same moment.
- **Change both values.** If you only change `timeZone`, the clock moves to the new country but the countdown still ends at the old timestamp.
- Use the UTC offset that the target country has at midnight on January 1. Some countries observe daylight saving time in January, so verify the offset if you target a different year or a Southern Hemisphere zone.
- The first argument of `Intl.DateTimeFormat` is the locale (`es-CR` → `es-ES`, for example). `hourCycle: 'h23'` keeps the clock on a 24-hour cycle.

Examples for January 1, 2027:

| Country / region | `timeZone` | UTC offset on Jan 1 | Value inside `Date.parse(...)` |
| --- | --- | --- | --- |
| Costa Rica | `America/Costa_Rica` | `-06:00` | `2027-01-01T00:00:00-06:00` |
| Spain (peninsular) | `Europe/Madrid` | `+01:00` | `2027-01-01T00:00:00+01:00` |
| Mexico (central) | `America/Mexico_City` | `-06:00` | `2027-01-01T00:00:00-06:00` |
| Colombia | `America/Bogota` | `-05:00` | `2027-01-01T00:00:00-05:00` |
| Argentina | `America/Argentina/Buenos_Aires` | `-03:00` | `2027-01-01T00:00:00-03:00` |
| Chile (mainland) | `America/Santiago` | `-03:00` | `2027-01-01T00:00:00-03:00` |
| United States (Eastern) | `America/New_York` | `-05:00` | `2027-01-01T00:00:00-05:00` |
| Japan | `Asia/Tokyo` | `+09:00` | `2027-01-01T00:00:00+09:00` |

For countries with several time zones, use the specific city/region zone (for example, `America/Los_Angeles` instead of `America/New_York`). Remember to update the visible country name, year, and New Year message as described below.

### 2. Change texts and year

All visible copy lives in `index.html` and `main.js`. Keep the element IDs and CSS class names unchanged; only edit the text content.

| File | Element or string | What it controls |
| --- | --- | --- |
| `index.html` | `<html lang="es">` | Document language (update when translating) |
| `index.html` | `<title>Noche 2027 · Playa</title>` | Browser tab title |
| `index.html` | `.nav__marca` | Brand in the top bar |
| `index.html` | `#titulo` | Heading above the countdown: `Falta para 2027` |
| `index.html` | `.contador__unidad` (four spans) | Countdown units: `días`, `horas`, `minutos`, `segundos` |
| `index.html` | `.hora` text | Clock label: `Hora en Costa Rica` |
| `index.html` | `#pantalla` initial label | Fullscreen button: `Pantalla completa` |
| `index.html` | `aria-label` on `nav`, the countdown `section`, and `#escena` | Accessible labels for screen readers |
| `main.js` | `'¡Feliz 2027!'` | Celebration message when the countdown hits zero |
| `main.js` | `'Pantalla completa'` and `'Salir'` | Fullscreen button labels toggled by JavaScript |
| `main.js` | `'es-CR'` | Locale used by the clock formatter |

For example, to change the heading and celebration message:

```html
<!-- index.html: before -->
<h1 id="titulo">Falta para 2027</h1>
<!-- index.html: after -->
<h1 id="titulo">Countdown to 2028</h1>
```

```js
// main.js: before
$('feliz').textContent = '¡Feliz 2027!';
// main.js: after
$('feliz').textContent = 'Happy New Year 2028!';
```

To change the year, search for `2027` in `index.html` and `main.js` and update every occurrence, including the timestamp in `Date.parse(...)` (for example, `2028-01-01T00:00:00-06:00`). Remember that the offset may change for a different year. File names such as `noche2027-playa.css` do not affect behavior and do not need to be renamed.

### 3. Change the page colors and fonts

The page theme is controlled by CSS custom properties at the top of `noche2027-playa.css`:

```css
:root {
  --color-noche: #070b22;
  --color-oro: #ffd166;
  --color-coral: #ff6b6b;
  --color-turquesa: #64dfdf;
  --font-display: 'Silkscreen', 'Pixelify Sans', monospace;
  --font-body: 'Space Grotesk', 'Work Sans', system-ui, sans-serif;
}
```

Changing these tokens updates the page UI (background, panel, buttons, clock, and countdown accents). Fonts are loaded through the Google Fonts `<link>` in `index.html`; update that link if you use different families. These page tokens do not recolor the pixel-art PNGs; see the next section for the firework palette and scene config.

### 4. Customize the pixel-art scene

**Replacing the actual artwork is possible, but it is not a quick edit.** The project has no standalone image files: every pixel-art layer is stored as a base64-encoded PNG data URI inside `escena-datos.js`. To replace the drawings, you would need to export PNGs at the matching dimensions, convert them to data URIs, and embed them in each responsive variant (`160` and `240` for smaller screens, `ancho` for wide landscape). Editing the base64 strings by hand is not practical.

**Easy changes that do not require touching the images:** the firework palette, burst positions, burst types, rocket launch positions, and campfire/moon-reflection settings are plain configuration values in `main.js` and `escena-datos.js`.

Each scene variant in `window.ESCENAS` (`"160"`, `"240"`, `"320"`, `"ancho"`) stores:

- `base`: background PNG (sky, sea, moon, sand, and painted campfire and people).
- `luces`: three overlay PNGs for the twinkling light layers.
- `frente` (narrow variants) or `palmas` (wide variant): foreground PNG overlay(s).
- `fw`: firework bursts as `[x, y, radius, colorIndex, type]`. Valid types are `radial`, `willow`, `ring`, and `crys`; `colorIndex` is `0`, `1`, or `2`.
- `tr`: rocket trails as `[x, colorIndex]`.
- `fire`: horizontal position of the animated campfire sparks.
- `moon`: `[x, y, radius]`; the reflection in the water uses its horizontal position and radius.

The renderer currently selects variants `160`, `240`, and `ancho`; `320` exists in `escena-datos.js` but is not currently selected by `main.js`.

**Example 1: recolor every firework (quickest change).** In `main.js`:

```js
// Before
const COL = ['#ff6b6b', '#ffd166', '#64dfdf'];

// After
const COL = ['#ff4fa3', '#b388ff', '#7dffd8'];
```

This palette colors fireworks, rocket trails, and their reflections on the water. The campfire keeps its own colors.

**Example 2: move, resize, or change one burst.** In `escena-datos.js`, inside the `"160"` variant near the top of the file:

```js
// Before (single line in escena-datos.js)
"fw": [[42, 44, 26, 0, "radial"], [136, 86, 17, 2, "crys"], [60, 90, 14, 1, "willow"]],

// After (single line): the first burst moves to (60, 50), grows to radius 30,
// becomes a ring, and uses color index 2
"fw": [[60, 50, 30, 2, "ring"], [136, 86, 17, 2, "crys"], [60, 90, 14, 1, "willow"]],
```

Leave the `base64` strings untouched for this kind of tweak. Scene settings are per responsive variant, so mirror the change in `"240"` and `"ancho"` if you want the same effect on tablets and desktops. To change the scenery itself (sky, sand, moon drawing, objects, or palm silhouettes), you must replace the embedded PNG layers.
