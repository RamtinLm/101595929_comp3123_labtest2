# Personal Weather (COMP 3123 Lab Test 2)

A React app that shows the current weather for any city, using live data from OpenWeatherMap.

- **Student:** Ramtin Loghmani (101595929)
- **Live app:** https://101595929-comp3123-labtest2.vercel.app
- **API used:** OpenWeatherMap Current Weather API (`https://api.openweathermap.org/data/2.5/weather`)

## Features

- Search any city by name (`Tokyo`) or with a country code (`Paris,FR`)
- Loads your home city on start (Toronto by default); one click makes any city your home
- Greeting and a short tip for the day, based on the city's local time and weather
- Daylight bar that shows where the sun is between sunrise and sunset
- Theme changes with the weather (clear, clouds, rain, storm, snow, mist) and gets darker at night
- Light animated weather layer behind the cards (rain, snow, drifting clouds, sun or moon glow), switched off when the system asks for reduced motion
- Cards fade in on every new result
- Official OpenWeatherMap condition icon, weather icons for every detail, Poppins font
- °C / °F toggle that converts without calling the API again, and remembers your choice
- Last 5 searches saved as buttons (still there after a refresh)
- Shows every field from the API response: temperature, feels like, high and low, humidity, pressure, sea and ground level, visibility, wind speed, direction and gust, cloudiness, rain and snow, sunrise, sunset, local time, coordinates, country, time zone, city ID, data source and response code
- Clear messages for errors: city not found, empty search, wrong or inactive key, no connection
- Works on phones (cards stack in one column)

## Tech

React 19 + Vite, Axios, RxJS, react-icons, @fontsource/poppins. Hosted on Vercel.

## How React and RxJS are used

- **State (`useState`):** weather data, loading, error message, unit, recent searches
- **Effects (`useEffect`):** sets up the search stream and loads your home city on start, saves recent searches, home city and unit, updates the browser tab title
- **Refs (`useRef`):** holds the RxJS Subject and focuses the search box
- **Props:** `App` passes `weather` and `unit` to `CurrentWeather`, `WeatherDetails`, `SunProgress` and `LocationInfo`, the weather group to `WeatherEffects`, and callbacks to `SearchBar`, `UnitToggle`, `RecentSearches` and the home city button
- **RxJS (Observable):** every search goes into a `Subject`. The pipe trims the text, skips empty searches and uses `switchMap`, so if a new search starts before the old one finishes, the old request is cancelled. The Axios call itself is wrapped in an `Observable` (`getWeather$`).

## Setup

```bash
git clone https://github.com/RamtinLm/101595929_comp3123_labtest2.git
cd 101595929_comp3123_labtest2
npm install
cp .env.example .env.local
```

Put your OpenWeatherMap key in `.env.local`:

```
VITE_OWM_API_KEY=your_api_key_here
```

Then run:

```bash
npm run dev
```

Open http://localhost:5173

Note: a brand new OpenWeatherMap key can take up to about 2 hours to start working (until then the API returns 401).

**Hosting (Vercel):** import the repo, keep the Vite preset, add `VITE_OWM_API_KEY` under Environment Variables, deploy.

## Project structure

```
src/
  api/weatherApi.js         Axios call wrapped in an RxJS Observable
  utils/weather.js          unit conversion, local time, icon URL, sky group, greeting, tip, daylight
  components/
    SearchBar.jsx           search form (controlled input)
    UnitToggle.jsx          °C / °F switch
    RecentSearches.jsx      last 5 cities
    CurrentWeather.jsx      main card: greeting, date, place, icon, temperature, tip, home button
    WeatherDetails.jsx      detail tiles with icons
    SunProgress.jsx         daylight bar
    WeatherEffects.jsx      animated rain, snow, clouds or glow
    LocationInfo.jsx        the rest of the API response
  App.jsx                   state, effects and the RxJS search stream
  index.css                 layout and weather themes
```

## Screenshots

### 1. Home city on load (Toronto)
<img src="screenshots/01.png" alt="Toronto weather on load" width="800">

### 2. Search result for a city where it is daytime
<img src="screenshots/02.png" alt="Daytime city search result" width="800">

### 3. Different weather condition (theme and icon change)
<img src="screenshots/03.png" alt="Different weather theme" width="800">

### 4. Fahrenheit toggle
<img src="screenshots/04.png" alt="Temperatures in Fahrenheit" width="800">

### 5. Error: city not found
<img src="screenshots/05.png" alt="City not found message" width="800">

### 6. Error: empty search
<img src="screenshots/06.png" alt="Empty search message" width="800">

### 7. Mobile layout
<img src="screenshots/07.png" alt="Mobile layout" width="320">

## Notes and assumptions

- The API returns temperature in Kelvin by default. The app converts it to °C or °F, so the unit toggle does not need a new request.
- Dates and times (sunrise, sunset, last updated) are shown in the city's local time, using the `timezone` offset from the response.
- Rain, snow and wind gust only show up when the API sends them.
- The API key lives in `.env.local`, which is not in this repo. Any key used by a front-end app can still be seen in the browser's network requests, which is fine for this lab.
