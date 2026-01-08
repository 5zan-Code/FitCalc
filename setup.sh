#!/bin/bash

# FitCalc Setup and Run Script

echo "🏋️ FitCalc - Setup Script"
echo "========================="
echo ""

# Check if node is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "✅ Dependencies installed successfully!"
echo ""

# Run tests
echo "🧪 Running tests..."
npm test -- --run

if [ $? -ne 0 ]; then
    echo "⚠️ Some tests failed, but the app should still work"
else
    echo "✅ All tests passed!"
fi

echo ""
echo "🚀 Setup complete!"
echo ""
echo "To start the development server, run:"
echo "  npm run dev"
echo ""
echo "To build for production, run:"
echo "  npm run build"
echo ""
echo "To run tests, run:"
echo "  npm test"
