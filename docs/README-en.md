# Meteo

A small, static weather dashboard built with plain HTML, CSS and JavaScript.

## Overview

Lightweight client-only UI that uses the Open-Meteo APIs for geocoding and
weather forecasts. It shows current conditions, hourly and daily forecasts,
sunrise/sunset visualization, and basic atmospheric details.

## Key Features

- Current weather (temperature, humidity, wind, pressure, visibility)
- Hourly forecast (next 12 hours)
- 7-day daily forecast
- Sunrise / sunset arc with daylight duration
- Autocomplete city search (Open-Meteo geocoding)
- Unit toggle (Celsius / Fahrenheit)
- Minimal, responsive UI with no build step required

## Project layout

- css/style.css — site styles
- js/app.js — main application logic
- index.html — entry page
- site.webmanifest — PWA manifest with icon references
- favicon-*.png, apple-touch-icon.png, favicon.ico — icons at project root
- docs/README-en.md — this file
- docs/README-fr.md — French README
- LICENSE.txt — MIT license

## Quick start

1. Open the project folder and open index.html in a browser.

Optional — run a local static server (recommended for correct fetch behavior):

```bash
# Python 3 (works on Windows, macOS, Linux)
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

## Configuration

- No API key required. The app uses public Open-Meteo endpoints.
- To change language/timezone formatting, edit `js/app.js` locale options.

## Development

- Edit `css/style.css` and `js/app.js` inside the `css/` and `js/` folders.
- The project is dependency-free — edit files and refresh the browser.

## Contributing

- Fork or clone the repository, open a PR with a short description, and
  keep changes focused and documented.

## License

MIT — feel free to adapt and re-use. Include attribution if you redistribute.

## Contact / Next Steps
If you would like to contact me for more information or simply give me feedback, please don’t hesitate:

Email – olivierr.joshua@gmail.com
