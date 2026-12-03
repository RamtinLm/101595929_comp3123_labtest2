// The API sends temperature in Kelvin (default units), so we convert it here
export const toUnit = (kelvin, unit) =>
  unit === 'F' ? ((kelvin - 273.15) * 9) / 5 + 32 : kelvin - 273.15;

export const formatTemp = (kelvin, unit) => `${Math.round(toUnit(kelvin, unit))}°${unit}`;

// Wind speed comes in metres per second
export const formatWind = (speed, unit) =>
  unit === 'F' ? `${(speed * 2.23694).toFixed(1)} mph` : `${(speed * 3.6).toFixed(1)} km/h`;

// Visibility comes in metres (the API caps it at 10,000)
export const formatVisibility = (metres, unit) => {
  if (metres === undefined) return 'N/A';
  return unit === 'F' ? `${(metres / 1609.34).toFixed(1)} mi` : `${(metres / 1000).toFixed(1)} km`;
};

const DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const windDirection = (deg) => DIRECTIONS[Math.round(deg / 45) % 8];

// The API gives UTC unix time plus the city's offset in seconds,
// so we add the offset and format it as UTC to get the city's local time
export const cityTime = (unix, offset, options) =>
  new Date((unix + offset) * 1000).toLocaleString('en-US', { timeZone: 'UTC', ...options });

export const formatClock = (unix, offset) =>
  cityTime(unix, offset, { hour: 'numeric', minute: '2-digit' });

export const formatOffset = (offset) => {
  const sign = offset < 0 ? '-' : '+';
  const total = Math.abs(offset);
  const hours = String(Math.floor(total / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  return `UTC${sign}${hours}:${minutes}`;
};

// Official OpenWeatherMap icon, picked by the icon code in the response (e.g. 01n)
export const iconUrl = (icon) => `https://openweathermap.org/img/wn/${icon}@2x.png`;

// Picks a theme from the condition code groups on openweathermap.org/weather-conditions
export const getTheme = (conditionId, icon) => {
  let group = 'clouds';
  if (conditionId >= 200 && conditionId < 300) group = 'storm';
  else if (conditionId >= 300 && conditionId < 600) group = 'rain';
  else if (conditionId >= 600 && conditionId < 700) group = 'snow';
  else if (conditionId >= 700 && conditionId < 800) group = 'mist';
  else if (conditionId === 800) group = 'clear';

  const night = icon.endsWith('n');
  return `theme-${group}${night ? ' is-night' : ''}`;
};
