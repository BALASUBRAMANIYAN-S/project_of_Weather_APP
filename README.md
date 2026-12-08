# Weather Report

See the weather for any city in the world: right now, hour by hour for the next 24 hours, and for the next 7 days.
Built with React and Vite. It uses only **free APIs that need no API key**, so there is nothing secret in the code.

## Free APIs used

| API | What the app uses it for | Address | Key needed? |
|-----|--------------------------|---------|-------------|
| [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) | City suggestions while you type in the search box | `https://geocoding-api.open-meteo.com/v1/search` | No |
| [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs) | Current weather, next 24 hours, 7-day forecast, UV, wind, humidity, sunrise and sunset | `https://api.open-meteo.com/v1/forecast` | No |
| [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) | Air quality (US AQI), PM2.5 and PM10 | `https://air-quality-api.open-meteo.com/v1/air-quality` | No |
| [BigDataCloud Reverse Geocoding (client)](https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api) | **My location**: turns your position into a city name, or finds your approximate area from your internet connection when the exact position is not available | `https://api.bigdatacloud.net/data/reverse-geocode-client` | No |

Good to know:

- **Open-Meteo** is free for non-commercial use, up to about 10,000 requests a day, and gives weather for anywhere in the world. Its data is under the CC BY 4.0 licence, so the app shows "Weather data by Open-Meteo.com" in the footer. For a commercial site, see their [pricing](https://open-meteo.com/en/pricing).
- **BigDataCloud's client API** is free when called from the visitor's own browser, which is how this app uses it.
- Each city you open makes **2 requests** (forecast and air quality). Typing in the search box makes 1 request after you pause typing.
- All requests go straight from the browser to these services. There is no server of our own.

## How to use the app

1. **Find a city.** Type at least 2 letters in **Search a city**. Suggestions appear below; pick one with the mouse, or use the ↑ ↓ keys and press **Enter**.
2. **Or use where you are.** Click **My location** and allow location when the browser asks.
   - If the browser cannot find your exact position in time (common on desktop PCs), the app shows your **approximate area** from your internet connection and tells you so.
   - If you blocked location, allow it again from the icon at the left of the address bar.
3. **Read the weather.**
   - **Top-left card:** temperature now, condition, feels like, today's high / low, rain chance and the city's local time. ⟳ refreshes it.
   - **Today's details:** air quality, UV index (today's highest), wind with direction and gusts, humidity, sunrise and sunset with hours of daylight, visibility and pressure.
   - **Next 24 hours:** scroll sideways to see each hour, with its chance of rain.
   - **7-day forecast:** one card per day with the high, low and chance of rain. Today is highlighted.
4. **Switch °C / °F** at the top right. °F also shows wind in mph and visibility in miles.
5. **Recent places** appear as buttons under the search box. Click one to open it again, or **×** to remove it.

The app remembers your last city, your °C / °F choice and your recent places, so it opens where you left off. It refreshes the weather by itself every 15 minutes while the page is open.
The page background changes with the weather: blue sky by day, dark at night, grey for clouds, and darker for rain, snow or storms.

## Run it on your computer

You need [Node.js](https://nodejs.org/) 18 or newer.

```bash
npm install
npm run dev      # opens at http://localhost:5173
```

Other commands:

```bash
npm run build    # production files in dist/
npm run preview  # try the production build
npm run lint     # check the code
```

No `.env` file or API key is needed.

## Put it online

It is a static site, so any static host works:

- **Vercel / Netlify / Cloudflare Pages:** import the repository. Build command `npm run build`, output folder `dist`.
- **GitHub Pages:** run `npm run build` and publish the `dist` folder.

## Project structure

```
src/
├── App.jsx                  page layout, My location, °C/°F, recent places, auto refresh
├── components/
│   ├── SearchBox.jsx        city search with suggestions
│   ├── Weather.jsx          current card, today's details, next 24 hours, 7-day forecast
│   ├── WeatherIcon.jsx      weather pictures (SVG)
│   └── Icons.jsx            small interface icons
├── hooks/useStoredState.js  settings remembered in the browser
├── lib/
│   ├── api.js               requests to Open-Meteo and BigDataCloud
│   ├── format.js            units, times, UV and air quality levels
│   └── weatherCodes.js      weather code -> label, picture and background
└── index.css                all styles
```

## Tech stack

React 19, Vite 6, plain CSS. No other libraries.
