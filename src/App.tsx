/**
 * Main App component
 */

import { useState, useEffect, useMemo } from 'react';
import type { UserInputs, MacroPreset, ValidationError } from './lib/types';
import { calculateResults } from './lib';
import { validateInputs, hasMinimumInputs } from './lib/calculators/validation';
import { InputForm } from './components/InputForm';
import { ResultCards } from './components/ResultCards';
import { MacroPresetSelector } from './components/MacroPresetSelector';

const STORAGE_KEY = 'fitcalc_inputs';
const STORAGE_PRESET_KEY = 'fitcalc_preset';

function App() {
  const [inputs, setInputs] = useState<Partial<UserInputs>>(() => {
    // Load from localStorage if available
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load stored inputs:', error);
    }
    return {};
  });

  const [macroPreset, setMacroPreset] = useState<MacroPreset>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_PRESET_KEY);
      if (stored) {
        return stored as MacroPreset;
      }
    } catch (error) {
      console.error('Failed to load stored preset:', error);
    }
    return 'balanced';
  });

  const [activeTab, setActiveTab] = useState<'inputs' | 'results' | 'advanced'>('inputs');

  // Persist inputs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));
    } catch (error) {
      console.error('Failed to save inputs:', error);
    }
  }, [inputs]);

  // Persist macro preset to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESET_KEY, macroPreset);
    } catch (error) {
      console.error('Failed to save preset:', error);
    }
  }, [macroPreset]);

  // Validate inputs
  const errors: ValidationError[] = useMemo(() => {
    if (!hasMinimumInputs(inputs)) {
      return [];
    }
    return validateInputs(inputs as UserInputs);
  }, [inputs]);

  // Calculate results
  const results = useMemo(() => {
    if (errors.length > 0 || !hasMinimumInputs(inputs)) {
      return null;
    }
    try {
      return calculateResults(inputs as UserInputs, macroPreset);
    } catch (error) {
      console.error('Calculation error:', error);
      return null;
    }
  }, [inputs, macroPreset, errors]);

  const canShowResults = hasMinimumInputs(inputs) && errors.length === 0 && results !== null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            FitCalc
          </h1>
          <p className="text-gray-600 mt-1">
            Body composition calculator & fitness planning tool
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === 'inputs'}
            aria-controls="inputs-panel"
            onClick={() => setActiveTab('inputs')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              activeTab === 'inputs'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Inputs
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'results'}
            aria-controls="results-panel"
            onClick={() => setActiveTab('results')}
            disabled={!canShowResults}
            className={`px-4 py-2 font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed ${
              activeTab === 'results'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Results {canShowResults && '✓'}
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'advanced'}
            aria-controls="advanced-panel"
            onClick={() => setActiveTab('advanced')}
            className={`px-4 py-2 font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              activeTab === 'advanced'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            About
          </button>
        </div>

        {/* Tab Panels */}
        <div>
          {activeTab === 'inputs' && (
            <div id="inputs-panel" role="tabpanel" aria-labelledby="inputs-tab">
              <InputForm
                inputs={inputs}
                onChange={setInputs}
                errors={errors}
              />
              
              {hasMinimumInputs(inputs) && errors.length === 0 && (
                <div className="mt-6">
                  <button
                    onClick={() => setActiveTab('results')}
                    className="btn-primary w-full md:w-auto text-lg"
                  >
                    Calculate Results →
                  </button>
                </div>
              )}
              
              {hasMinimumInputs(inputs) && errors.length > 0 && (
                <div className="mt-6 card bg-red-50 border border-red-200">
                  <h3 className="text-lg font-semibold text-red-900 mb-2">
                    Please fix the following errors:
                  </h3>
                  <ul className="list-disc list-inside space-y-1">
                    {errors.map((error, index) => (
                      <li key={index} className="text-red-700">
                        {error.message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'results' && (
            <div id="results-panel" role="tabpanel" aria-labelledby="results-tab">
              {canShowResults ? (
                <>
                  <div className="mb-6 card">
                    <MacroPresetSelector value={macroPreset} onChange={setMacroPreset} />
                  </div>
                  <ResultCards results={results} />
                </>
              ) : (
                <div className="card">
                  <p className="text-gray-600">
                    Please fill out the required inputs to see your results.
                  </p>
                  <button
                    onClick={() => setActiveTab('inputs')}
                    className="btn-primary mt-4"
                  >
                    Go to Inputs
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'advanced' && (
            <div id="advanced-panel" role="tabpanel" aria-labelledby="advanced-tab">
              <div className="card space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">About FitCalc</h2>
                
                <section>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Overview</h3>
                  <p className="text-gray-700">
                    FitCalc is a comprehensive body composition and fitness planning tool that helps you estimate 
                    body fat percentage, metabolic rate, daily calorie needs, and macronutrient targets. All 
                    calculations happen in your browser—no data is sent to servers, ensuring complete privacy.
                  </p>
                </section>

                <section>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Methods Used</h3>
                  <div className="space-y-3 text-gray-700">
                    <div>
                      <strong>Body Fat:</strong>
                      <ul className="list-disc list-inside ml-4 mt-1">
                        <li>Jackson-Pollock 3-site skinfold (most accurate if measured correctly)</li>
                        <li>US Navy circumference method (good alternative)</li>
                        <li>BMI-based estimation (fallback, less accurate)</li>
                      </ul>
                    </div>
                    <div>
                      <strong>BMR (Basal Metabolic Rate):</strong>
                      <ul className="list-disc list-inside ml-4 mt-1">
                        <li>Katch-McArdle formula (uses lean body mass, preferred)</li>
                        <li>Mifflin-St Jeor formula (when body fat is unknown)</li>
                      </ul>
                    </div>
                    <div>
                      <strong>TDEE:</strong> BMR × Physical Activity Level multiplier
                    </div>
                    <div>
                      <strong>Macros:</strong> Evidence-based protein recommendations (1.6-2.7 g/kg), 
                      minimum fat requirements (0.6-0.8 g/kg), with remaining calories from carbs
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Limitations & Tips</h3>
                  <ul className="list-disc list-inside space-y-2 text-gray-700">
                    <li>All calculations are <strong>estimates</strong>. Individual metabolism varies ±10-15%.</li>
                    <li>Track your actual results for 2-3 weeks and adjust calories by ±100-150 if needed.</li>
                    <li>Skinfold and circumference measurements require practice for accuracy.</li>
                    <li>Weight fluctuates daily due to water, food, and stress. Use weekly averages.</li>
                    <li>Slower rates of change preserve muscle better and are more sustainable.</li>
                    <li>This tool is for educational purposes only and is not medical advice.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Privacy</h3>
                  <p className="text-gray-700">
                    FitCalc runs entirely in your browser. Your data is stored locally on your device only 
                    (using localStorage) and is never transmitted to any server. No analytics, tracking, or 
                    cookies are used.
                  </p>
                </section>

                <section>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Health Disclaimer</h3>
                  <p className="text-gray-700">
                    This tool provides estimates for educational purposes and is not medical advice. Consult 
                    a qualified healthcare professional before making significant dietary changes, especially 
                    if you are pregnant, breastfeeding, underweight, under 18, or managing medical conditions. 
                    Very low calorie diets can be dangerous without medical supervision.
                  </p>
                </section>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>
            FitCalc - Privacy-first fitness calculator. All calculations done locally in your browser.
          </p>
          <p className="mt-2">
            Not medical advice. Consult professionals for personalized guidance.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
