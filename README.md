# Weather App

A simple React app that shows the current weather for any city you type in.

## Features

- Enter a city name and click **Get Report**
- Shows the weather condition, temperature (°C) and a short description
- Data comes from the [OpenWeatherMap](https://openweathermap.org/api) current weather API

## Tech Stack

- React 19 + Vite
- Axios
- React Router 7

## Getting Started

**Prerequisites:** Node.js 18+ and npm

```bash
git clone https://github.com/BALASUBRAMANIYAN-S/project_of_Weather_APP.git
cd project_of_Weather_APP
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## API key

The app needs an OpenWeatherMap API key.

1. Create a free account at [openweathermap.org](https://openweathermap.org/) and copy your API key.
2. Use your own key in the request in `src/components/Header.jsx`.

> Tip: do not commit a real key to a public repo. Keep it in a `.env` file (for example `VITE_WEATHER_KEY=...`), read it with `import.meta.env.VITE_WEATHER_KEY`, and add `.env` to `.gitignore`.

## Project Structure

```
src/
├── components/Header.jsx   # Search box, API call and result display
├── App.jsx
├── Home.jsx
├── index.css
└── main.jsx
```
