# Daywear

An illustrated five-day outfit planner built with vanilla JavaScript, CSS and SVG. Search for a city or use your location, choose Casual, Work or Active, and select a day to see the outfit change.

![Daywear showing a warm casual outfit in Bengaluru](preview.png)

## How it works

The first visit shows Bengaluru as an example with live data. The planner uses daily apparent highs and lows, weather codes, peak wind speed and precipitation probability. Recommendations are rule-based. Large temperature swings add a layer, rain changes footwear and strong winds suppress umbrella suggestions. The drawings illustrate garment types. The text list includes accessories and specific fabrics.

Open the packing list to combine all five days into a checklist and print or save it as a PDF. Checkmarks are retained for the last checklist by place label, starting date and occasion. All GPS lookups share the label “Current location”.

## Data and privacy

[Open-Meteo](https://open-meteo.com/) supplies forecasts and geocoding with location data from [GeoNames](https://www.geonames.org/). The free service requires no key for non-commercial use. Search terms and selected city coordinates go to the service. Device location is optional and rounded to two decimal places before transmission. The last searched city, occasion, unit and checklist stay in browser storage. Device coordinates are not persisted.

## Run and test

Use Node.js 24, Python 3 and Google Chrome.

```sh
npm ci
npm test
npm run build
npm run e2e
python3 -m http.server 8000 --directory dist
```

Visit [localhost](http://localhost:8000). The browser suite uses controlled forecasts for reproducible mobile, desktop and outage tests. Deploy the contents of dist over HTTPS for browser geolocation. Vercel settings are included.
