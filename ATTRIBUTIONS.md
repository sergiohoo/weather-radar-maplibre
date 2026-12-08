# Attributions

## Radar data — Iowa Environmental Mesonet (IEM)

- **Product:** NEXRAD N0Q base-reflectivity composite (CONUS), served as XYZ tiles in Web Mercator:
  `https://mesonet.agron.iastate.edu/cache/tile.py/1.0.0/nexrad-n0q-900913[-mNNm]/{z}/{x}/{y}.png`
- **Provider:** Iowa Environmental Mesonet, Iowa State University — https://mesonet.agron.iastate.edu/
- **Terms:** IEM's disclaimer (https://mesonet.agron.iastate.edu/disclaimer.php) states the
  materials are in the public domain and may be used freely for any lawful purpose, and that
  attributing the Iowa Environmental Mesonet of Iowa State University "would be appreciated".
  Data is provided without warranty and **must not be used for safety-critical decisions**.
- **Colour ramp:** the legend follows the reflectivity ramp documented at
  https://mesonet.agron.iastate.edu/docs/nexrad_mosaic/ (`reflect_ramp.png`, standard NWS 5-dBZ palette).
- Upstream: NEXRAD Level III data from NOAA / National Weather Service.
- Please be considerate: this demo requests 11 frames and refreshes them every 5 minutes only.

## Basemap — OpenFreeMap

- Style: `https://tiles.openfreemap.org/styles/dark` — https://openfreemap.org
- © OpenMapTiles — https://openmaptiles.org/
- Data © OpenStreetMap contributors (ODbL) — https://www.openstreetmap.org/copyright

## Libraries

- [MapLibre GL JS](https://maplibre.org/) — BSD-3-Clause
- [Vue 3](https://vuejs.org/), [Vite](https://vite.dev/), [Vitest](https://vitest.dev/) — MIT
