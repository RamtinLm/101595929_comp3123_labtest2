import { useEffect, useRef, useState } from "react";
import { Subject, catchError, filter, map, of, switchMap, tap } from "rxjs";
import { getWeather$ } from "./api/weatherApi";
import { formatTemp, getSky } from "./utils/weather";
import SearchBar from "./components/SearchBar";
import RecentSearches from "./components/RecentSearches";
import UnitToggle from "./components/UnitToggle";
import CurrentWeather from "./components/CurrentWeather";
import WeatherDetails from "./components/WeatherDetails";
import SunProgress from "./components/SunProgress";
import LocationInfo from "./components/LocationInfo";
import WeatherEffects from "./components/WeatherEffects";

const DEFAULT_HOME = "Toronto,CA";
const RECENT_KEY = "labtest2-recent";
const HOME_KEY = "personal-weather-home";
const UNIT_KEY = "personal-weather-unit";

// Reads a saved value; storage can fail in private windows, so fall back to a default
const loadSaved = (key, fallback) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved ?? fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage is optional, the app still works without it
  }
};

const loadRecent = () => {
  const saved = loadSaved(RECENT_KEY, []);
  return Array.isArray(saved) ? saved : [];
};

const loadHome = () => {
  const saved = loadSaved(HOME_KEY, DEFAULT_HOME);
  return typeof saved === "string" ? saved : DEFAULT_HOME;
};

const loadUnit = () => (loadSaved(UNIT_KEY, "C") === "F" ? "F" : "C");

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState(loadUnit);
  const [recent, setRecent] = useState(loadRecent);
  const [home, setHome] = useState(loadHome);

  const searchRef = useRef(null); // holds the RxJS Subject
  const inputRef = useRef(null); // lets us focus the search box

  // Sets up the RxJS search stream once, then loads your home city
  useEffect(() => {
    const search$ = new Subject();
    searchRef.current = search$;

    const subscription = search$
      .pipe(
        map((city) => city.trim()),
        filter((city) => city.length > 0),
        tap(() => {
          setLoading(true);
          setError("");
        }),
        // switchMap drops the older request when a newer search comes in
        switchMap((city) =>
          getWeather$(city).pipe(
            map((data) => ({ data })),
            catchError((err) => of({ error: err.message })),
          ),
        ),
      )
      .subscribe((result) => {
        setLoading(false);
        if (result.error) {
          setError(result.error);
          return;
        }
        const query = `${result.data.name},${result.data.sys.country}`;
        setWeather(result.data);
        setRecent((prev) =>
          [
            query,
            ...prev.filter(
              (city) => city.toLowerCase() !== query.toLowerCase(),
            ),
          ].slice(0, 5),
        );
      });

    search$.next(loadHome());
    inputRef.current?.focus();

    return () => subscription.unsubscribe();
  }, []);

  // Remembers recent searches, home city and unit between visits
  useEffect(() => save(RECENT_KEY, recent), [recent]);
  useEffect(() => save(HOME_KEY, home), [home]);
  useEffect(() => save(UNIT_KEY, unit), [unit]);

  // Shows the city and temperature in the browser tab
  useEffect(() => {
    document.title = weather
      ? `${weather.name} ${formatTemp(weather.main.temp, unit)} | Personal Weather`
      : "Personal Weather";
  }, [weather, unit]);

  const handleSearch = (city) => {
    if (city.trim() === "") {
      setError("Type a city name first.");
      inputRef.current?.focus();
      return;
    }
    searchRef.current?.next(city);
  };

  const currentCity = weather ? `${weather.name},${weather.sys.country}` : "";
  const isHome = currentCity.toLowerCase() === home.toLowerCase();

  const sky = weather
    ? getSky(weather.weather[0].id, weather.weather[0].icon)
    : { group: "clouds", night: false };

  return (
    <div className={`app theme-${sky.group}${sky.night ? " is-night" : ""}`}>
      <WeatherEffects group={sky.group} night={sky.night} />

      <main className="container">
        <header className="top">
          <h1 className="brand">
            Personal <span>Weather</span>
          </h1>
          <UnitToggle unit={unit} onChange={setUnit} />
        </header>

        <SearchBar
          onSearch={handleSearch}
          loading={loading}
          inputRef={inputRef}
        />
        <RecentSearches
          cities={recent}
          onSelect={handleSearch}
          onClear={() => setRecent([])}
        />

        {error && (
          <p className="message error" role="alert">
            {error}
          </p>
        )}
        {loading && weather === null && (
          <p className="message">Loading weather...</p>
        )}

        {weather && (
          // key makes the cards fade in again for every new result
          <div
            key={`${weather.id}-${weather.dt}`}
            className={`layout${loading ? " is-loading" : ""}`}
          >
            <CurrentWeather
              weather={weather}
              unit={unit}
              isHome={isHome}
              onSetHome={() => setHome(currentCity)}
            />
            <div className="side">
              <WeatherDetails weather={weather} unit={unit} />
              <SunProgress weather={weather} />
              <LocationInfo weather={weather} />
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        Data from{" "}
        <a href="https://openweathermap.org" target="_blank" rel="noreferrer">
          OpenWeatherMap
        </a>{" "}
        · Ramtin Loghmani (101595929) · COMP 3123 Lab Test 2
      </footer>
    </div>
  );
}

export default App;
