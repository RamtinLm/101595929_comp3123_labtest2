const UNITS = ['C', 'F'];

// Switches between Celsius and Fahrenheit without calling the API again
function UnitToggle({ unit, onChange }) {
  return (
    <div className="unit-toggle" role="group" aria-label="Temperature unit">
      {UNITS.map((option) => (
        <button
          key={option}
          type="button"
          className={option === unit ? 'active' : ''}
          aria-pressed={option === unit}
          onClick={() => onChange(option)}
        >
          °{option}
        </button>
      ))}
    </div>
  );
}

export default UnitToggle;
