// Fixed positions so the effect looks random but stays the same on every render
const PARTICLES = Array.from({ length: 40 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 53) % 20) / 10,
  speed: 0.6 + ((i * 29) % 10) / 20,
  size: 4 + (i % 4) * 2,
}));

const CLOUDS = [
  { top: 8, duration: 60, delay: 0 },
  { top: 30, duration: 80, delay: -25 },
  { top: 55, duration: 70, delay: -50 },
];

// A light animated layer behind the cards: rain, snow, drifting clouds or a sun/moon glow
function WeatherEffects({ group, night }) {
  if (group === "rain" || group === "storm") {
    return (
      <div className="effects" aria-hidden="true">
        {PARTICLES.map((drop, index) => (
          <span
            key={index}
            className="drop"
            style={{
              left: `${drop.left}%`,
              animationDelay: `${drop.delay}s`,
              animationDuration: `${drop.speed}s`,
            }}
          />
        ))}
        {group === "storm" && <span className="flash" />}
      </div>
    );
  }

  if (group === "snow") {
    return (
      <div className="effects" aria-hidden="true">
        {PARTICLES.map((flake, index) => (
          <span
            key={index}
            className="flake"
            style={{
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDelay: `${flake.delay * 3}s`,
              animationDuration: `${flake.speed * 8}s`,
            }}
          />
        ))}
      </div>
    );
  }

  if (group === "clear") {
    return (
      <div className="effects" aria-hidden="true">
        <span className={night ? "moon-glow" : "sun-glow"} />
      </div>
    );
  }

  // clouds and mist
  return (
    <div className="effects" aria-hidden="true">
      {CLOUDS.map((cloud) => (
        <span
          key={cloud.top}
          className="cloud"
          style={{
            top: `${cloud.top}%`,
            animationDuration: `${cloud.duration}s`,
            animationDelay: `${cloud.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default WeatherEffects;
