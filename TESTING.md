# Testing Guide

This guide explains how to test the DOM Element Classifier package locally.

## Prerequisites

1. Build the package:

```bash
npm run build
```

2. Make sure `dist/` folder contains compiled JavaScript files.

## Testing Methods

### Method 1: Browser Testing with HTML File (Recommended)

1. Create a test HTML file (see `examples/test.html` below)
2. Open it in a browser
3. Open browser console to see results
4. Check DOM elements for `data-classification-name` and `data-hm-id` attributes

### Method 2: Local Development Server

1. Use a local server (e.g., `http-server`, `python -m http.server`, or VS Code Live Server)
2. Serve the test HTML file
3. Open in browser

### Method 3: Node.js Testing (for unit tests)

1. Set up Jest (already configured in package.json)
2. Create test files in `tests/` directory
3. Run `npm test`

## Quick Test

### Step 1: Build the Package

```bash
npm run build
```

### Step 2: Create Test HTML File

Create `test.html` in the project root (see example below).

### Step 3: Open in Browser

Open `test.html` in your browser and check:

- Browser console for classification results
- DOM inspector to see `data-classification-name` and `data-hm-id` attributes
- Debug overlay (if enabled) to visualize classified elements

### Step 4: Verify Results

1. **Check Console Output**: Should show classification statistics
2. **Inspect Elements**: Right-click elements → Inspect → Check for attributes
3. **Debug Overlay**: If enabled, elements should be highlighted

## Example Test HTML

See `examples/test.html` for a complete example.

## Testing Checklist

- [ ] Package builds successfully (`npm run build`)
- [ ] Test HTML loads without errors
- [ ] Console shows classification results
- [ ] Elements have `data-classification-name` attribute
- [ ] Elements have `data-hm-id` attribute
- [ ] Debug overlay works (if enabled)
- [ ] Different element types are correctly identified
- [ ] Naming conventions are followed (numbers, labels, etc.)

## Common Issues

### Issue: "Cannot find module"

**Solution**: Make sure you've built the package (`npm run build`)

### Issue: "Module not found" in browser

**Solution**: Use ES modules correctly or use a bundler

### Issue: No attributes on elements

**Solution**: Check console for errors, verify the classifier ran successfully

### Issue: Debug overlay not showing

**Solution**: Enable overlay in config: `debug: { overlay: true }`

## Advanced Testing

### Test Specific Element Types

```javascript
// Test logo detection
const logo = document.querySelector("header img");
const result = await classifyElement(logo);
console.log(result);

// Test product tile
const productTile = document.querySelector(".product-card");
const result = await classifyElement(productTile);
console.log(result);
```

### Test with Different Configurations

```javascript
// Low confidence threshold
const results = await classifyDOM({
  confidenceThreshold: 0.5,
});

// With debug overlay
const results = await classifyDOM({
  debug: {
    enabled: true,
    overlay: true,
    logging: true,
  },
});
```

### Export and Verify Results

```javascript
const classifier = new DOMElementClassifier();
const results = await classifier.classifyDOM();

// Export as JSON
const json = classifier.export(results, { format: "json" });
console.log(json);

// Export as CSV
const csv = classifier.export(results, { format: "csv" });
console.log(csv);

// Get summary
const summary = classifier.getSummary(results);
console.log(summary);
```
