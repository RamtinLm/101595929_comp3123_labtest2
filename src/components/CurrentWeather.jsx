import { FiHome, FiMapPin } from "react-icons/fi";
import {
  cityTime,
  formatClock,
  formatTemp,
  getGreeting,
  getTip,
  iconUrl,
} from "../utils/weather";

// Main card: greeting, day, date, place, icon, temperature, condition, tip and home city button
function CurrentWeather({ weather, unit, isHome, onSetHome }) {
  const { name, sys, timezone, dt, main } = weather;
  const condition = weather.weather[0];

  return (
    <section className="hero-card">
      <p className="hero-greeting">
        {getGreeting(dt, timezone)} from {name}
      </p>
      <p className="hero-day">{cityTime(dt, timezone, { weekday: "long" })}</p>
      <p className="hero-date">
        {cityTime(dt, timezone, {
          month: "long",
          day: "numeric",
          year: "numeric",
        })}{" "}
        · {formatClock(dt, timezone)} local time
      </p>
      <p className="hero-place">
        <FiMapPin aria-hidden="true" /> {name}, {sys.country}
      </p>
      <img
        className="hero-icon"
        src={iconUrl(condition.icon)}
        alt={condition.description}
        width="120"
        height="120"
      />
      <p className="hero-temp">{formatTemp(main.temp, unit)}</p>
      <p className="hero-desc">{condition.description}</p>
      <p className="hero-tip">{getTip(weather)}</p>
      <p className="hero-range">
        High {formatTemp(main.temp_max, unit)} · Low{" "}
        {formatTemp(main.temp_min, unit)}
      </p>
      <button
        type="button"
        className={`home-btn${isHome ? " active" : ""}`}
        onClick={onSetHome}
        disabled={isHome}
      >
        <FiHome aria-hidden="true" />{" "}
        {isHome ? "Your home city" : "Make this my home city"}
      </button>
    </section>
  );
}

export default CurrentWeather;
