// Shows the last searched cities as buttons so the user can load them again in one click
function RecentSearches({ cities, onSelect, onClear }) {
  if (cities.length === 0) return null;

  return (
    <div className="recent">
      <span className="recent-label">Recent</span>
      {cities.map((city) => (
        <button
          key={city}
          type="button"
          className="chip"
          onClick={() => onSelect(city)}
        >
          {city.replace(",", ", ")}
        </button>
      ))}
      <button type="button" className="chip chip-clear" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}

export default RecentSearches;
