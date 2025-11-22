#!/bin/bash

# Quick test script for DOM Element Classifier
# This script builds the package and starts a local server for testing

echo "🔨 Building package..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo "✅ Build successful!"
echo ""
echo "📦 Starting local server..."
echo "🌐 Open http://localhost:8000/examples/test.html in your browser"
echo "   Or http://localhost:8000/examples/simple-test.html for a simpler test"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Try different methods to start a server
if command -v python3 &> /dev/null; then
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    python -m http.server 8000
elif command -v npx &> /dev/null; then
    npx http-server -p 8000
else
    echo "❌ No HTTP server found. Please install Python or Node.js"
    echo "   Or use: python -m http.server 8000"
    echo "   Or use: npx http-server"
    exit 1
fi

