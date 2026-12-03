import { useState } from "react";
import { FiSearch } from "react-icons/fi";

// Controlled input; the parent (App) decides what happens with the city
function SearchBar({ onSearch, loading, inputRef }) {
  const [city, setCity] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(city);
    setCity("");
  };

  return (
    <form className="search" onSubmit={handleSubmit}>
      <FiSearch className="search-icon" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Search a city, e.g. Tokyo or Paris,FR"
        aria-label="City name"
      />
      <button type="submit" disabled={loading}>
        {loading ? "Loading..." : "Search"}
      </button>
    </form>
  );
}

export default SearchBar;
