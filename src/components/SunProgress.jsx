import { WiSunrise, WiSunset } from "react-icons/wi";
import { formatClock, getDaylight } from "../utils/weather";

// A bar that shows where the sun is right now, between sunrise and sunset
function SunProgress({ weather }) {
  const { sys, timezone } = weather;
  const { percent, label } = getDaylight(weather);

  return (
    <section className="sun">
      <div className="sun-head">
        <h2 className="section-title">Daylight</h2>
        <span className="sun-label">{label}</span>
      </div>
      <div className="sun-track">
        <div className="sun-fill" style={{ width: `${percent}%` }} />
        <span className="sun-dot" style={{ left: `${percent}%` }} />
      </div>
      <div className="sun-times">
        <span>
          <WiSunrise aria-hidden="true" /> {formatClock(sys.sunrise, timezone)}
        </span>
        <span>
          {formatClock(sys.sunset, timezone)} <WiSunset aria-hidden="true" />
        </span>
      </div>
    </section>
  );
}

export default SunProgress;
