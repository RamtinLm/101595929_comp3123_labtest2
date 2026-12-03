import {
  WiBarometer,
  WiCloud,
  WiFog,
  WiHumidity,
  WiRaindrop,
  WiSnowflakeCold,
  WiStrongWind,
  WiSunrise,
  WiSunset,
  WiThermometer,
  WiWindDeg,
} from "react-icons/wi";
import {
  formatClock,
  formatTemp,
  formatVisibility,
  formatWind,
  windDirection,
} from "../utils/weather";

// Some fields are missing for some cities, so show N/A instead of breaking
const hpa = (value) => (value === undefined ? "N/A" : `${value} hPa`);

// One small tile per value from the response
function WeatherDetails({ weather, unit }) {
  const { main, wind, clouds, visibility, sys, timezone, rain, snow } = weather;

  const items = [
    {
      label: "Feels like",
      value: formatTemp(main.feels_like, unit),
      Icon: WiThermometer,
    },
    { label: "Humidity", value: `${main.humidity}%`, Icon: WiHumidity },
    { label: "Wind", value: formatWind(wind.speed, unit), Icon: WiStrongWind },
    {
      label: "Wind direction",
      value: `${windDirection(wind.deg)} (${wind.deg}°)`,
      Icon: WiWindDeg,
      rotate: wind.deg,
    },
    { label: "Pressure", value: hpa(main.pressure), Icon: WiBarometer },
    { label: "Sea level", value: hpa(main.sea_level), Icon: WiBarometer },
    { label: "Ground level", value: hpa(main.grnd_level), Icon: WiBarometer },
    {
      label: "Visibility",
      value: formatVisibility(visibility, unit),
      Icon: WiFog,
    },
    { label: "Cloudiness", value: `${clouds.all}%`, Icon: WiCloud },
    {
      label: "Sunrise",
      value: formatClock(sys.sunrise, timezone),
      Icon: WiSunrise,
    },
    {
      label: "Sunset",
      value: formatClock(sys.sunset, timezone),
      Icon: WiSunset,
    },
  ];

  // Optional fields: only shown when the API sends them
  if (wind.gust !== undefined) {
    items.push({
      label: "Wind gust",
      value: formatWind(wind.gust, unit),
      Icon: WiStrongWind,
    });
  }
  if (rain?.["1h"] !== undefined) {
    items.push({
      label: "Rain (last hour)",
      value: `${rain["1h"]} mm`,
      Icon: WiRaindrop,
    });
  }
  if (snow?.["1h"] !== undefined) {
    items.push({
      label: "Snow (last hour)",
      value: `${snow["1h"]} mm`,
      Icon: WiSnowflakeCold,
    });
  }

  return (
    <section className="details">
      <h2 className="section-title">Today&apos;s details</h2>
      <div className="details-grid">
        {items.map(({ label, value, Icon, rotate }) => (
          <div className="detail" key={label}>
            <Icon
              className="detail-icon"
              style={
                rotate === undefined
                  ? undefined
                  : { transform: `rotate(${rotate}deg)` }
              }
              aria-hidden="true"
            />
            <div>
              <p className="detail-label">{label}</p>
              <p className="detail-value">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WeatherDetails;
