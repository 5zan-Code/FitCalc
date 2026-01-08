/**
 * InputForm component for collecting user measurements and goals
 */

import { useState } from 'react';
import type { UserInputs, Sex, ActivityLevel, GoalType } from '../lib/types';
import { UnitToggle } from './UnitToggle';
import { InfoTooltip } from './InfoTooltip';
import { kgToLb, lbToKg, cmToIn, inToCm } from '../lib/calculators/units';
import { RECOMMENDED_RATES } from '../lib/calculators/goals';

interface InputFormProps {
  inputs: Partial<UserInputs>;
  onChange: (inputs: Partial<UserInputs>) => void;
  errors: Array<{ field: string; message: string }>;
}

export function InputForm({ inputs, onChange, errors }: InputFormProps) {
  const [isMetric, setIsMetric] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const getError = (field: string) => errors.find(e => e.field === field)?.message;

  const handleUnitToggle = (metric: boolean) => {
    if (metric === isMetric) return;
    
    // Convert existing values
    const converted: Partial<UserInputs> = { ...inputs };
    
    if (inputs.heightCm !== undefined) {
      converted.heightCm = metric ? inToCm(inputs.heightCm) : cmToIn(inputs.heightCm);
    }
    if (inputs.weightKg !== undefined) {
      converted.weightKg = metric ? lbToKg(inputs.weightKg) : kgToLb(inputs.weightKg);
    }
    if (inputs.goalWeightKg !== undefined) {
      converted.goalWeightKg = metric ? lbToKg(inputs.goalWeightKg) : kgToLb(inputs.goalWeightKg);
    }
    if (inputs.neckCm !== undefined) {
      converted.neckCm = metric ? inToCm(inputs.neckCm) : cmToIn(inputs.neckCm);
    }
    if (inputs.waistCm !== undefined) {
      converted.waistCm = metric ? inToCm(inputs.waistCm) : cmToIn(inputs.waistCm);
    }
    if (inputs.hipCm !== undefined) {
      converted.hipCm = metric ? inToCm(inputs.hipCm) : cmToIn(inputs.hipCm);
    }
    
    setIsMetric(metric);
    onChange(converted);
  };

  return (
    <div className="card space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Your Measurements</h2>
        <UnitToggle isMetric={isMetric} onChange={handleUnitToggle} />
      </div>

      {/* Basic Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="age" className="label">
            Age (years) *
          </label>
          <input
            type="number"
            id="age"
            className="input-field"
            value={inputs.age || ''}
            onChange={(e) => onChange({ ...inputs, age: parseFloat(e.target.value) || undefined })}
            min="13"
            max="90"
            required
            aria-invalid={!!getError('age')}
            aria-describedby={getError('age') ? 'age-error' : undefined}
          />
          {getError('age') && (
            <p id="age-error" className="error-text" role="alert">{getError('age')}</p>
          )}
        </div>

        <div>
          <label htmlFor="sex" className="label">
            Sex (assigned at birth) *
            <InfoTooltip content="Used for physiological equations. Choose sex assigned at birth for most accurate calculations." />
          </label>
          <select
            id="sex"
            className="input-field"
            value={inputs.sex || ''}
            onChange={(e) => onChange({ ...inputs, sex: e.target.value as Sex })}
            required
            aria-invalid={!!getError('sex')}
          >
            <option value="">Select...</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          {getError('sex') && (
            <p className="error-text" role="alert">{getError('sex')}</p>
          )}
        </div>

        <div>
          <label htmlFor="height" className="label">
            Height ({isMetric ? 'cm' : 'in'}) *
          </label>
          <input
            type="number"
            id="height"
            className="input-field"
            value={inputs.heightCm || ''}
            onChange={(e) => onChange({ ...inputs, heightCm: parseFloat(e.target.value) || undefined })}
            step="0.1"
            required
            aria-invalid={!!getError('height')}
          />
          {getError('height') && (
            <p className="error-text" role="alert">{getError('height')}</p>
          )}
        </div>

        <div>
          <label htmlFor="weight" className="label">
            Weight ({isMetric ? 'kg' : 'lb'}) *
          </label>
          <input
            type="number"
            id="weight"
            className="input-field"
            value={inputs.weightKg || ''}
            onChange={(e) => onChange({ ...inputs, weightKg: parseFloat(e.target.value) || undefined })}
            step="0.1"
            required
            aria-invalid={!!getError('weight')}
          />
          {getError('weight') && (
            <p className="error-text" role="alert">{getError('weight')}</p>
          )}
        </div>
      </div>

      {/* Activity Level */}
      <div>
        <label htmlFor="activity" className="label">
          Activity Level *
          <InfoTooltip content="Sedentary: Little/no exercise. Lightly active: 1-3 days/week. Moderately active: 3-5 days/week. Very active: 6-7 days/week. Extra active: Physical job + training." />
        </label>
        <select
          id="activity"
          className="input-field"
          value={inputs.activityLevel || ''}
          onChange={(e) => onChange({ ...inputs, activityLevel: e.target.value as ActivityLevel })}
          required
        >
          <option value="">Select...</option>
          <option value="sedentary">Sedentary (little or no exercise)</option>
          <option value="lightly">Lightly Active (1-3 days/week)</option>
          <option value="moderately">Moderately Active (3-5 days/week)</option>
          <option value="very">Very Active (6-7 days/week)</option>
          <option value="extra">Extra Active (physical job + training)</option>
        </select>
      </div>

      {/* Goal Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="goalType" className="label">
            Goal *
          </label>
          <select
            id="goalType"
            className="input-field"
            value={inputs.goalType || ''}
            onChange={(e) => onChange({ ...inputs, goalType: e.target.value as GoalType })}
            required
          >
            <option value="">Select...</option>
            <option value="loss">Fat Loss</option>
            <option value="gain">Muscle Gain</option>
            <option value="maintenance">Maintenance</option>
            <option value="recomposition">Recomposition</option>
          </select>
        </div>

        <div>
          <label htmlFor="goalRate" className="label">
            Weekly Rate (% body weight) *
            <InfoTooltip 
              content={`Recommended: Loss 0.25-1.0%, Gain 0.25-0.5%. Slower rates preserve muscle better. ${inputs.goalType === 'loss' ? 'Use 0.5% or slower if lean.' : ''}`} 
            />
          </label>
          <input
            type="number"
            id="goalRate"
            className="input-field"
            value={inputs.goalRatePercentPerWeek || ''}
            onChange={(e) => onChange({ ...inputs, goalRatePercentPerWeek: parseFloat(e.target.value) || undefined })}
            step="0.1"
            min="0"
            max="2"
            placeholder={inputs.goalType ? RECOMMENDED_RATES[inputs.goalType]?.default.toString() : '0.5'}
            required
          />
        </div>
      </div>

      {/* Optional Goal Weight */}
      <div className="md:w-1/2">
        <label htmlFor="goalWeight" className="label">
          Goal Weight ({isMetric ? 'kg' : 'lb'}) (optional)
        </label>
        <input
          type="number"
          id="goalWeight"
          className="input-field"
          value={inputs.goalWeightKg || ''}
          onChange={(e) => onChange({ ...inputs, goalWeightKg: parseFloat(e.target.value) || undefined })}
          step="0.1"
        />
        {getError('goalWeightKg') && (
          <p className="error-text" role="alert">{getError('goalWeightKg')}</p>
        )}
      </div>

      {/* Advanced Measurements Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2 text-primary-600 font-medium hover:text-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded px-2 py-1"
          aria-expanded={showAdvanced}
        >
          <span className={`transform transition-transform ${showAdvanced ? 'rotate-90' : ''}`}>
            ▶
          </span>
          {showAdvanced ? 'Hide' : 'Show'} Advanced Measurements (for better body fat estimate)
        </button>
      </div>

      {/* Advanced Measurements */}
      {showAdvanced && (
        <div className="space-y-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Optional measurements improve body fat estimation. Use a measuring tape for circumferences.
          </p>

          {/* Circumferences */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Circumferences ({isMetric ? 'cm' : 'in'})
              <InfoTooltip content="Measure neck at smallest point, waist at navel level (don't suck in!), hips at widest point." />
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="neck" className="label">Neck</label>
                <input
                  type="number"
                  id="neck"
                  className="input-field"
                  value={inputs.neckCm || ''}
                  onChange={(e) => onChange({ ...inputs, neckCm: parseFloat(e.target.value) || undefined })}
                  step="0.1"
                />
              </div>
              <div>
                <label htmlFor="waist" className="label">Waist</label>
                <input
                  type="number"
                  id="waist"
                  className="input-field"
                  value={inputs.waistCm || ''}
                  onChange={(e) => onChange({ ...inputs, waistCm: parseFloat(e.target.value) || undefined })}
                  step="0.1"
                />
                {getError('waistCm') && (
                  <p className="error-text" role="alert">{getError('waistCm')}</p>
                )}
              </div>
              {inputs.sex === 'female' && (
                <div>
                  <label htmlFor="hip" className="label">Hips</label>
                  <input
                    type="number"
                    id="hip"
                    className="input-field"
                    value={inputs.hipCm || ''}
                    onChange={(e) => onChange({ ...inputs, hipCm: parseFloat(e.target.value) || undefined })}
                    step="0.1"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Skinfolds */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Skinfold Measurements (mm)
              <InfoTooltip 
                content={`Requires calipers. ${inputs.sex === 'male' ? 'Men: chest (diagonal), abdomen (vertical), thigh (vertical).' : 'Women: triceps (vertical), suprailiac (diagonal), thigh (vertical).'} All three required.`}
              />
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="sf1" className="label">
                  {inputs.sex === 'male' ? 'Chest' : 'Triceps'}
                </label>
                <input
                  type="number"
                  id="sf1"
                  className="input-field"
                  value={inputs.skinfold1 || ''}
                  onChange={(e) => onChange({ ...inputs, skinfold1: parseFloat(e.target.value) || undefined })}
                  step="0.1"
                />
              </div>
              <div>
                <label htmlFor="sf2" className="label">
                  {inputs.sex === 'male' ? 'Abdomen' : 'Suprailiac'}
                </label>
                <input
                  type="number"
                  id="sf2"
                  className="input-field"
                  value={inputs.skinfold2 || ''}
                  onChange={(e) => onChange({ ...inputs, skinfold2: parseFloat(e.target.value) || undefined })}
                  step="0.1"
                />
              </div>
              <div>
                <label htmlFor="sf3" className="label">Thigh</label>
                <input
                  type="number"
                  id="sf3"
                  className="input-field"
                  value={inputs.skinfold3 || ''}
                  onChange={(e) => onChange({ ...inputs, skinfold3: parseFloat(e.target.value) || undefined })}
                  step="0.1"
                />
              </div>
            </div>
            {getError('skinfolds') && (
              <p className="error-text" role="alert">{getError('skinfolds')}</p>
            )}
          </div>

          {/* Optional Activity Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Additional Activity
              <InfoTooltip content="Add specific activity data. Be careful not to double-count exercise already included in your activity level." />
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="steps" className="label">Steps per day</label>
                <input
                  type="number"
                  id="steps"
                  className="input-field"
                  value={inputs.stepsPerDay || ''}
                  onChange={(e) => onChange({ ...inputs, stepsPerDay: parseInt(e.target.value) || undefined })}
                />
              </div>
              <div>
                <label htmlFor="exercise" className="label">
                  Extra exercise calories
                </label>
                <input
                  type="number"
                  id="exercise"
                  className="input-field"
                  value={inputs.exerciseCalories || ''}
                  onChange={(e) => onChange({ ...inputs, exerciseCalories: parseInt(e.target.value) || undefined })}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
