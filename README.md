# Daywear

An illustrated five-day outfit planner built with vanilla JavaScript, CSS and SVG. Search for a city or use your location, choose Casual, Work or Active, and select a day to see the outfit change.

![Daywear showing a warm casual outfit in Bengaluru](preview.png)

## How it works

The first visit shows Bengaluru as an example with live data. The planner uses daily apparent highs and lows, weather codes, peak wind speed and precipitation probability. Recommendations are rule-based. Large temperature swings add a layer, rain changes footwear and strong winds suppress umbrella suggestions. The drawings illustrate garment types. The text list includes accessories and specific fabrics.

Open the packing list to combine all five days into a checklist and print or save it as a PDF. Checkmarks are retained for the last checklist by place label, starting date and occasion. All GPS lookups share the label “Current location”.

## Data and privacy

[Open-Meteo](https://open-meteo.com/) supplies forecasts and geocoding with location data from [GeoNames](https://www.geonames.org/). The free service requires no key for non-commercial use. Search terms and selected city coordinates go to the service. Device location is optional and rounded to two decimal places before transmission. The last searched city, occasion, unit and checklist stay in browser storage. Device coordinates are not persisted.

## Run and test

Use Node.js 24 and Google Chrome.

```sh
npm ci
npm test
npm run build
npm run e2e
node serve.js
```

Visit [localhost](http://localhost:4198). The browser suite uses controlled forecasts for reproducible mobile, desktop and outage tests. Deploy the repository over HTTPS with Vercel so the api directory is available alongside the static build. Vercel settings are included.

## Nearby clinics

Use my location requests one browser position. An explicit city selection searches around that city centre. The default forecast does not trigger a clinic lookup. The browser rounds latitude and longitude to two decimals before requesting /api/clinics. The Vercel function uses [Overpass](https://overpass-api.de/) to fetch mapped facilities within 6 km of the rounded point. The browser calculates straight-line distance from the original point and shows up to six matches within 5 km by category. Location accuracy varies. No GPS coordinates are written to local storage.

Listings © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Listings may be incomplete or outdated. Confirm services and hours directly. If the public service is unavailable, a Maps search is available. Following the Maps search link shares the rounded search centre with Google Maps. Directions links contain the facility coordinates.
