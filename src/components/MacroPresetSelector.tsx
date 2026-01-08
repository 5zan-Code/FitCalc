/**
 * MacroPresetSelector component
 */

import type { MacroPreset } from '../lib/types';
import { getPresetDescription } from '../lib/calculators/macros';

interface MacroPresetSelectorProps {
  value: MacroPreset;
  onChange: (preset: MacroPreset) => void;
}

export function MacroPresetSelector({ value, onChange }: MacroPresetSelectorProps) {
  const presets: { value: MacroPreset; label: string }[] = [
    { value: 'balanced', label: 'Balanced' },
    { value: 'lower-carb', label: 'Lower Carb' },
    { value: 'endurance', label: 'Endurance' }
  ];

  return (
    <div className="space-y-2">
      <label className="label">
        Macro Distribution Preset
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {presets.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => onChange(preset.value)}
            className={`p-3 text-left rounded-lg border-2 transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              value === preset.value
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
            aria-pressed={value === preset.value}
          >
            <div className="font-medium text-gray-900">{preset.label}</div>
          </button>
        ))}
      </div>
      <p className="text-sm text-gray-600 mt-2">
        {getPresetDescription(value)}
      </p>
    </div>
  );
}
