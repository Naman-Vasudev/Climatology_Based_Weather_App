# ClimaCast · Will It Rain on My Parade?

**Team Quasars · 2025 NASA International Space Apps Challenge**

Plan an outdoor event by exploring the weather around the same calendar date in previous years. ClimaCast uses [NASA POWER](https://power.larc.nasa.gov/) gridded daily estimates. A seasonal frequency describes the historical sample. It cannot tell you whether it will rain on a particular future day.

This is the maintained version of the [hackathon submission](https://github.com/Naman-Vasudev/final_nasa_space_apps/tree/6978884). The [original deployment](https://final-nasa-space-apps.vercel.app/) may differ from this repository.

## Try it

1. Search for a place, enter decimal coordinates such as `30.74, 76.79`, or click the map and drag the pin. Check the selected location before running the analysis.
2. Pick a date. Past dates request a single day. The most recent days may be unavailable. For today or a future date, select a window of ±7, 15, 30 or 45 days.
3. Select **Get Climate Analysis**. Inspect the rain counts, temperature, wind, humidity, UV and comfort charts. Download the results for comparison.

### How rainfall is calculated

For upcoming dates the app requests daily data from January 1991 through three days before the current UTC date. It matches calendar dates across years, including December and January in the same season. A ±7 day window includes the center day and seven days on each side.

A rainy day has at least 1 mm of estimated liquid precipitation, calculated as corrected total precipitation minus snow precipitation. Days missing either measurement are excluded. The percentage divides rainy days by valid days, so partial years contribute fewer observations. This is a daily frequency across the window, not the chance of at least one rainy day during the whole event. Local conditions can differ from grid estimates. Check local forecasts and warnings before traveling.

## Run locally

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` and `npm run preview` to check the production bundle. Static hosts can serve `dist/`. The core dashboard needs internet access and no API key.

## Map and data services

[Leaflet](https://leafletjs.com/) and its styles ship in the build. [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) provide map data under the ODbL. Follow the [standard tile policy](https://operations.osmfoundation.org/policies/tiles/) and use your own tile service for heavy traffic. [Photon](https://photon.komoot.io/) handles place searches. Coordinate entry works without geocoding. If map tiles fail, use **Retry map** or select coordinates and continue.

The browser sends place queries to Photon, tile requests to OpenStreetMap and the selected coordinates and dates to NASA POWER.

## Optional AI tools

The summary, chat and planner controls are disabled by default. To enable them on Vercel, configure the server-only `API_KEY` for Gemini and set `VITE_ENABLE_AI=true` before rebuilding. Never put the key in a browser variable. The optional service sends analysis context and prompts to Gemini. Restrict endpoint access and configure usage limits before public use.
