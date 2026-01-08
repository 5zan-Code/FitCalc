# FitCalc - Body Composition & Fitness Calculator

A privacy-first, client-side web application for estimating body composition, metabolic rate, daily energy expenditure, calorie targets, and macronutrient distribution. All calculations happen in your browser—no data leaves your device.

## Features

- **Body Composition Analysis**
  - BMI calculation
  - Body fat percentage using multiple methods (Jackson-Pollock 3-site, US Navy, BMI estimate)
  - Lean body mass calculation

- **Metabolic Rate Estimation**
  - BMR using Katch-McArdle (with body composition) or Mifflin-St Jeor
  - TDEE with customizable activity levels
  - Optional step and exercise calorie tracking

- **Goal-Based Planning**
  - Fat loss, muscle gain, maintenance, or recomposition
  - Customizable weekly rate targets
  - Safety guardrails (calorie floors, deficit/surplus caps)
  - Timeline estimation

- **Macronutrient Distribution**
  - Evidence-based protein recommendations
  - Three presets: Balanced, Lower-Carb, Endurance
  - Fiber and hydration guidance

- **Privacy & Accessibility**
  - 100% client-side calculations
  - No tracking, analytics, or external API calls
  - localStorage persistence (optional, local only)
  - WCAG AA compliant
  - Mobile-first responsive design

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build
npm run preview
```

### Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm test -- --run

# Run with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

## Project Structure

```
src/
├── components/          # React components
│   ├── InfoTooltip.tsx
│   ├── InputForm.tsx
│   ├── MacroPresetSelector.tsx
│   ├── ResultCards.tsx
│   └── UnitToggle.tsx
├── lib/                 # Calculation logic
│   ├── calculators/
│   │   ├── bodyFat.ts   # Body fat percentage calculations
│   │   ├── bmr.ts       # Basal metabolic rate
│   │   ├── goals.ts     # Goal targets and timelines
│   │   ├── macros.ts    # Macronutrient distribution
│   │   ├── tdee.ts      # Total daily energy expenditure
│   │   ├── units.ts     # Unit conversions
│   │   └── validation.ts # Input validation
│   ├── index.ts         # Main calculator orchestration
│   └── types.ts         # TypeScript type definitions
├── styles/
│   └── index.css        # Tailwind CSS + custom styles
├── tests/               # Unit tests
│   ├── bodyFat.test.ts
│   ├── bmr.test.ts
│   ├── goals.test.ts
│   ├── integration.test.ts
│   ├── macros.test.ts
│   ├── tdee.test.ts
│   ├── units.test.ts
│   └── validation.test.ts
├── App.tsx              # Main application component
└── main.tsx             # Application entry point
```

## Calculation Methods

### Body Fat Percentage

The app uses the best available method based on user inputs:

1. **Jackson-Pollock 3-Site Skinfold** (preferred)
   - Men: chest, abdomen, thigh
   - Women: triceps, suprailiac, thigh
   - Formula: Body density → BF% = 495/D - 450
   - Requires skinfold calipers

2. **US Navy Circumference Method**
   - Men: waist, neck, height
   - Women: waist, hips, neck, height
   - Uses logarithmic equations
   - Good alternative when calipers unavailable

3. **BMI-Based Estimate** (fallback)
   - Deurenberg formula: BF% = 1.20×BMI + 0.23×age - 10.8×sex - 5.4
   - Least accurate but requires no measurements

### Basal Metabolic Rate (BMR)

- **Katch-McArdle** (preferred when body fat known):
  ```
  BMR = 370 + 21.6 × LBM_kg
  ```

- **Mifflin-St Jeor** (fallback):
  ```
  Men: BMR = 10×weight + 6.25×height - 5×age + 5
  Women: BMR = 10×weight + 6.25×height - 5×age - 161
  ```

### Total Daily Energy Expenditure (TDEE)

```
TDEE = BMR × Activity_Multiplier
```

Activity multipliers:
- Sedentary: 1.20
- Lightly Active: 1.375
- Moderately Active: 1.55
- Very Active: 1.725
- Extra Active: 1.90

### Goal Calculations

**Calorie Delta**:
```
Daily_Delta = (Weekly_Rate_kg × 7700 kcal/kg) / 7 days
Target_Calories = TDEE + Daily_Delta
```

**Safety Guardrails**:
- Maximum deficit: 30% of TDEE
- Maximum surplus: 20% of TDEE
- Calorie floors: 1500 kcal (men), 1200 kcal (women)
- Also enforces BMR + 10% minimum

### Macronutrients

**Protein**:
- Fat loss/recomposition: 2.0-2.3 g/kg (uses LBM if available)
- Muscle gain: 2.0 g/kg body weight
- Maintenance: 1.8 g/kg body weight

**Fat**:
- Minimum: 0.6 g/kg body weight
- Balanced: 30% of calories
- Lower-carb: 40% of calories
- Endurance: 25% of calories

**Carbohydrates**:
- Fills remaining calories: `(Calories - 4×Protein - 9×Fat) / 4`

**Fiber**:
- Target: 14g per 1000 kcal (range: 25-38g/day)

## Test Cases

The app includes comprehensive unit tests covering:

### Case A: Male with Navy Method
- Inputs: 30y male, 180cm, 80kg, waist 85cm, neck 38cm, moderate activity, 0.5% weekly loss
- Expected: BF% ~16.5-17.5%, BMR ~1780-1830 kcal, TDEE ~2700-2900 kcal

### Case B: Female with BMI Estimate
- Inputs: 28y female, 165cm, 62kg, no measurements, light activity, maintenance
- Expected: BMI ~22.8, BF% ~25-31% (low confidence), TDEE ~1850-2050 kcal

### Case C: Muscle Gain
- Inputs: 25y male, 178cm, 72kg, moderate activity, 0.25% weekly gain
- Expected: Daily surplus ~180-220 kcal, capped at 15-20% of TDEE

Run `npm test` to execute all test cases.

## Limitations

- **Estimates Only**: Individual metabolism can vary ±10-15% from calculations
- **Measurement Accuracy**: Skinfold and circumference measurements require proper technique
- **Individual Variation**: Genetics, hormones, stress, sleep, and training history all affect results
- **Not Real-Time**: Does not account for adaptive thermogenesis or metabolic adaptation
- **Statistical Averages**: Formulas are based on population averages

### Best Practices

1. **Track for 2-3 weeks** before making adjustments
2. Use **weekly weight averages** to smooth daily fluctuations
3. **Re-measure** body composition every 4-6 weeks
4. Adjust calories by **100-150 kcal** if progress stalls
5. **Prioritize consistency** over perfection
6. Consider working with professionals for personalized guidance

## Health & Safety Disclaimer

⚠️ **Important**: This tool provides estimates for educational purposes only and does **not** constitute medical advice.

**Consult a qualified healthcare professional** before:
- Making significant dietary changes
- Starting any weight loss or muscle gain program
- If you are pregnant, breastfeeding, or under 18
- If you have any medical conditions (diabetes, heart disease, eating disorders, etc.)
- If considering very low calorie diets (<1200 kcal)

**Warning Signs** - Stop and seek professional help if you experience:
- Extreme fatigue or weakness
- Dizziness or fainting
- Hair loss or brittle nails
- Disrupted menstrual cycle
- Obsessive thoughts about food or body image

## Privacy

- **No data collection**: All calculations occur in your browser
- **No tracking**: No analytics, cookies, or third-party scripts
- **Local storage only**: Your inputs are saved locally on your device (can be cleared)
- **No accounts**: No registration or personal information required
- **Open source**: Code is transparent and auditable

## Technology Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Vitest** - Unit testing

## Contributing

This is a demonstration project. For production use:
1. Add more comprehensive error handling
2. Implement progressive web app (PWA) features for offline use
3. Add data export/import functionality
4. Include more body fat calculation methods (e.g., bioelectrical impedance correlation)
5. Add adjustment tracking over time
6. Implement multi-language support

## License

This project is provided as-is for educational purposes.

## References

- Jackson, A.S., & Pollock, M.L. (1978). Generalized equations for predicting body density of men/women.
- Mifflin, M.D., et al. (1990). A new predictive equation for resting energy expenditure in healthy individuals.
- Katch, F.I., & McArdle, W.D. (1973). Prediction of body density from simple anthropometric measurements.
- US Navy body fat standards and equations
- Deurenberg, P., et al. (1991). Body mass index as a measure of body fatness.
- Phillips, S.M., & Van Loon, L.J. (2011). Dietary protein for athletes.

---

**Version**: 1.0.0  
**Last Updated**: 2026-01-06
