import { cityTime, formatOffset } from "../utils/weather";

// The rest of the response: location, condition code, time zone and data source
function LocationInfo({ weather }) {
  const { coord, id, base, sys, timezone, dt, cod } = weather;
  const condition = weather.weather[0];

  const rows = [
    [
      "Condition",
      `${condition.main} (code ${condition.id}, icon ${condition.icon})`,
    ],
    ["Coordinates", `${coord.lat}, ${coord.lon}`],
    ["Country", sys.country],
    ["Time zone", formatOffset(timezone)],
    [
      "Last updated",
      `${cityTime(dt, timezone, { dateStyle: "medium", timeStyle: "short" })} local`,
    ],
    ["City ID", id],
    [
      "Data source",
      sys.id === undefined ? base : `${base} (station ${sys.id})`,
    ],
    ["Response code", cod],
  ];

  return (
    <section className="info">
      <h2 className="section-title">More from the API</h2>
      <dl className="info-list">
        {rows.map(([label, value]) => (
          <div className="info-row" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default LocationInfo;
