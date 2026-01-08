/**
 * UnitToggle component for switching between metric and imperial units
 */

interface UnitToggleProps {
  isMetric: boolean;
  onChange: (isMetric: boolean) => void;
  label?: string;
}

export function UnitToggle({ isMetric, onChange, label = 'Units' }: UnitToggleProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-gray-700" id="unit-toggle-label">
        {label}:
      </span>
      <div
        className="relative inline-flex items-center"
        role="group"
        aria-labelledby="unit-toggle-label"
      >
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`px-3 py-1.5 text-sm font-medium rounded-l-md border focus:outline-none focus:ring-2 focus:ring-primary-500 focus:z-10 transition-colors ${
            isMetric
              ? 'bg-primary-600 text-white border-primary-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
          aria-pressed={isMetric}
        >
          Metric
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`px-3 py-1.5 text-sm font-medium rounded-r-md border border-l-0 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:z-10 transition-colors ${
            !isMetric
              ? 'bg-primary-600 text-white border-primary-600'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
          }`}
          aria-pressed={!isMetric}
        >
          Imperial
        </button>
      </div>
    </div>
  );
}
