// The API sends temperature in Kelvin (default units), so we convert it here
export const toUnit = (kelvin, unit) =>
  unit === "F" ? ((kelvin - 273.15) * 9) / 5 + 32 : kelvin - 273.15;

export const formatTemp = (kelvin, unit) =>
  `${Math.round(toUnit(kelvin, unit))}°${unit}`;

// Wind speed comes in metres per second
export const formatWind = (speed, unit) =>
  unit === "F"
    ? `${(speed * 2.23694).toFixed(1)} mph`
    : `${(speed * 3.6).toFixed(1)} km/h`;

// Visibility comes in metres (the API caps it at 10,000)
export const formatVisibility = (metres, unit) => {
  if (metres === undefined) return "N/A";
  return unit === "F"
    ? `${(metres / 1609.34).toFixed(1)} mi`
    : `${(metres / 1000).toFixed(1)} km`;
};

const DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export const windDirection = (deg) => DIRECTIONS[Math.round(deg / 45) % 8];

// The API gives UTC unix time plus the city's offset in seconds,
// so we add the offset and format it as UTC to get the city's local time
export const cityTime = (unix, offset, options) =>
  new Date((unix + offset) * 1000).toLocaleString("en-US", {
    timeZone: "UTC",
    ...options,
  });

export const formatClock = (unix, offset) =>
  cityTime(unix, offset, { hour: "numeric", minute: "2-digit" });

export const formatOffset = (offset) => {
  const sign = offset < 0 ? "-" : "+";
  const total = Math.abs(offset);
  const hours = String(Math.floor(total / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  return `UTC${sign}${hours}:${minutes}`;
};

// Official OpenWeatherMap icon, picked by the icon code in the response (e.g. 01n)
export const iconUrl = (icon) =>
  `https://openweathermap.org/img/wn/${icon}@2x.png`;

// Sorts the condition code into a group (from openweathermap.org/weather-conditions)
// and checks if it is night (icon codes ending in n, like 01n)
export const getSky = (conditionId, icon) => {
  let group = "clouds";
  if (conditionId >= 200 && conditionId < 300) group = "storm";
  else if (conditionId >= 300 && conditionId < 600) group = "rain";
  else if (conditionId >= 600 && conditionId < 700) group = "snow";
  else if (conditionId >= 700 && conditionId < 800) group = "mist";
  else if (conditionId === 800) group = "clear";

  return { group, night: icon.endsWith("n") };
};

// Greeting based on the hour in the city, not on your own clock
export const getGreeting = (unix, offset) => {
  const hour = new Date((unix + offset) * 1000).getUTCHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
};

// One short tip for the day, picked from the condition, feels-like temperature and wind
export const getTip = (weather) => {
  const { id, icon } = weather.weather[0];
  const feelsLike = weather.main.feels_like - 273.15;
  const windKmh = weather.wind.speed * 3.6;

  if (id >= 200 && id < 300)
    return "Thunderstorms around. Better to stay inside.";
  if (id >= 300 && id < 600) return "Grab an umbrella before you head out.";
  if (id >= 600 && id < 700)
    return "Snow outside. Boots and a warm coat today.";
  if (id >= 700 && id < 800) return "Low visibility. Take it slow on the road.";
  if (feelsLike <= -10) return "Freezing cold. Cover your face and hands.";
  if (feelsLike <= 5) return "Cold out there. Wear a warm jacket.";
  if (windKmh >= 30) return "Very windy. Hold on to your hat.";
  if (feelsLike >= 28) return "Hot day. Drink lots of water.";
  if (id === 800 && icon.endsWith("d")) return "Clear skies. Sunglasses on.";
  return "Nice enough out there. Enjoy your day.";
};

// Shows "12m" under an hour, otherwise "2h 5m"
export const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  return hours === 0 ? `${minutes}m` : `${hours}h ${minutes % 60}m`;
};

// Where the sun is between sunrise and sunset (0 to 100%), plus a short label
export const getDaylight = ({ dt, sys }) => {
  const total = sys.sunset - sys.sunrise;
  if (total <= 0) return { percent: 0, label: "No sunrise or sunset today" };

  const percent = Math.min(
    100,
    Math.max(0, ((dt - sys.sunrise) / total) * 100),
  );
  if (dt < sys.sunrise) {
    return {
      percent,
      label: `Sunrise in ${formatDuration(Math.round((sys.sunrise - dt) / 60))}`,
    };
  }
  if (dt >= sys.sunset) return { percent, label: "The sun has set" };
  return {
    percent,
    label: `${formatDuration(Math.round((sys.sunset - dt) / 60))} of daylight left`,
  };
};
