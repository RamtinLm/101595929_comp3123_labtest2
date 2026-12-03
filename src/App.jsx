import { useEffect, useRef, useState } from 'react';
import { Subject, catchError, filter, map, of, switchMap, tap } from 'rxjs';
import { getWeather$ } from './api/weatherApi';
import { formatTemp, getTheme } from './utils/weather';
import SearchBar from './components/SearchBar';
import RecentSearches from './components/RecentSearches';
import UnitToggle from './components/UnitToggle';
import CurrentWeather from './components/CurrentWeather';
import WeatherDetails from './components/WeatherDetails';
import LocationInfo from './components/LocationInfo';

const DEFAULT_CITY = 'Toronto';
const STORAGE_KEY = 'labtest2-recent';

// Reads saved recent searches; storage can fail in private windows, so fall back to an empty list
const loadRecent = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('C');
  const [recent, setRecent] = useState(loadRecent);

  const searchRef = useRef(null); // holds the RxJS Subject
  const inputRef = useRef(null); // lets us focus the search box

  // Sets up the RxJS search stream once, then loads the default city
  useEffect(() => {
    const search$ = new Subject();
    searchRef.current = search$;

    const subscription = search$
      .pipe(
        map((city) => city.trim()),
        filter((city) => city.length > 0),
        tap(() => {
          setLoading(true);
          setError('');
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
          [query, ...prev.filter((city) => city.toLowerCase() !== query.toLowerCase())].slice(0, 5),
        );
      });

    search$.next(DEFAULT_CITY);
    inputRef.current?.focus();

    return () => subscription.unsubscribe();
  }, []);

  // Saves recent searches whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
    } catch {
      // storage is optional, the app still works without it
    }
  }, [recent]);

  // Shows the city and temperature in the browser tab
  useEffect(() => {
    document.title = weather
      ? `${weather.name} ${formatTemp(weather.main.temp, unit)} | Weather Now`
      : 'Weather Now';
  }, [weather, unit]);

  const handleSearch = (city) => {
    if (city.trim() === '') {
      setError('Type a city name first.');
      inputRef.current?.focus();
      return;
    }
    searchRef.current?.next(city);
  };

  const themeClass = weather
    ? getTheme(weather.weather[0].id, weather.weather[0].icon)
    : 'theme-clouds';

  return (
    <div className={`app ${themeClass}`}>
      <main className="container">
        <header className="top">
          <h1 className="brand">
            Weather <span>Now</span>
          </h1>
          <UnitToggle unit={unit} onChange={setUnit} />
        </header>

        <SearchBar onSearch={handleSearch} loading={loading} inputRef={inputRef} />
        <RecentSearches cities={recent} onSelect={handleSearch} onClear={() => setRecent([])} />

        {error && (
          <p className="message error" role="alert">
            {error}
          </p>
        )}
        {loading && weather === null && <p className="message">Loading weather...</p>}

        {weather && (
          <div className={`layout${loading ? ' is-loading' : ''}`}>
            <CurrentWeather weather={weather} unit={unit} />
            <div className="side">
              <WeatherDetails weather={weather} unit={unit} />
              <LocationInfo weather={weather} />
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        Data from{' '}
        <a href="https://openweathermap.org" target="_blank" rel="noreferrer">
          OpenWeatherMap
        </a>{' '}
        · Ramtin Loghmani (101595929) · COMP 3123 Lab Test 2
      </footer>
    </div>
  );
}

export default App;
