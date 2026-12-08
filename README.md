# Weather Report

Current weather, the next 24 hours and a 7-day forecast for any city in the world, built with React and Vite.

## Features

- **City search with suggestions** while you type (arrow keys + Enter, or click)
- **Use my location** to get the weather where you are
- **Now:** temperature, feels like, condition, today's high / low and rain chance, local time of the place
- **Today's details:** air quality (US AQI, PM2.5), UV index, wind speed / direction / gusts, humidity, sunrise and sunset with daylight hours, visibility and pressure
- **Next 24 hours** and **7-day forecast** with rain chance and temperature range bars
- **°C / °F** switch (°F also shows wind in mph and visibility in miles)
- **Recent places** as one-click chips; the last city opens again on your next visit
- Background follows the weather and time of day (sunny, night, cloudy, rain, snow, storm)
- Refreshes itself every 15 minutes while the page is open
- Works on phones, keyboard friendly, respects "reduce motion"

## Data sources

- [Open-Meteo](https://open-meteo.com/): weather, forecast, air quality and city search. Free and **no API key needed**, so there is no secret in the code.
- [BigDataCloud](https://www.bigdatacloud.com/): turns your location into a place name for "Use my location".

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
npm run lint
```

## Project structure

```
src/
├── App.jsx                  page layout, location, units, recent places, auto refresh
├── components/
│   ├── SearchBox.jsx        city search with suggestions
│   ├── Weather.jsx          current card, today's details, hourly and 7-day forecast
│   ├── WeatherIcon.jsx      weather pictures (SVG)
│   └── Icons.jsx            small interface icons
├── hooks/useStoredState.js  settings remembered in the browser
├── lib/
│   ├── api.js               Open-Meteo and BigDataCloud requests
│   ├── format.js            units, times, UV and air quality levels
│   └── weatherCodes.js      weather code -> label, icon and background
└── index.css                all styles
```
