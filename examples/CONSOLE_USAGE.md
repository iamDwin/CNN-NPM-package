# Console Usage Guide

## Quick Start

### Method 1: Direct Console Paste (Recommended)

1. **Start your local server:**
   ```bash
   python3 -m http.server 8000
   # or
   npx http-server -p 8000
   ```

2. **Open any website** (e.g., https://example.com)

3. **Open browser console:**
   - Chrome/Edge: `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
   - Firefox: `F12` or `Ctrl+Shift+K` (Windows) / `Cmd+Option+K` (Mac)
   - Safari: `Cmd+Option+C` (Mac)

4. **Copy and paste the snippet:**
   - Open `examples/console-snippet.js`
   - Copy the entire file
   - Paste into console
   - Press Enter

5. **Run classification:**
   ```javascript
   classifyPage()
   ```

### Method 2: Using the Loader Page

1. Open `http://localhost:8000/examples/console-loader.html`
2. Click "Copy Snippet" button
3. Go to any website
4. Open console and paste
5. Run `classifyPage()`

## Available Functions

### `classifyPage(options)`

Classify all elements on the current page.

```javascript
// Basic usage
await classifyPage()

// With custom options
await classifyPage({
  confidenceThreshold: 0.5,
  debug: {
    overlay: true,
    logging: false
  }
})
```

### `inspectElement(selector)`

Classify a specific element by CSS selector.

```javascript
// Inspect a button
await inspectElement('.add-to-cart-button')

// Inspect by ID
await inspectElement('#hero-section')

// Inspect first product tile
await inspectElement('.product-tile')
```

### `exportResults(results)`

Export classification results as JSON file.

```javascript
const results = await classifyPage()
exportResults(results)
```

### `toggleOverlay()`

Toggle the visual debug overlay on/off.

```javascript
toggleOverlay()
```

## Examples

### Example 1: Classify and Inspect

```javascript
// Classify entire page
const results = await classifyPage()

// Check how many product tiles were found
console.log(results.summary.product_tile || 0)

// Inspect a specific element
await inspectElement('.product-card')
```

### Example 2: Export Results

```javascript
const results = await classifyPage()
exportResults(results)
// Downloads classification-results.json
```

### Example 3: Find All Classified Elements

```javascript
await classifyPage()

// Get all tagged elements
const tagged = document.querySelectorAll('[data-classification-name]')

// Log all classifications
tagged.forEach(el => {
  console.log(
    el.getAttribute('data-classification-name'),
    el.getAttribute('data-hm-id')
  )
})
```

### Example 4: Filter by Type

```javascript
const results = await classifyPage()

// Get all product tiles
const productTiles = results.elements.filter(
  el => el.type === 'product_tile'
)

console.log(`Found ${productTiles.length} product tiles`)
productTiles.forEach(tile => {
  console.log(tile.classificationName, tile.element)
})
```

## Configuration

### Update BASE_URL

If your server is running on a different URL, update the `BASE_URL` in the snippet:

```javascript
const BASE_URL = 'http://your-server.com/dist';
// or for production
const BASE_URL = 'https://cdn.example.com/dom-element-classifier/dist';
```

## Troubleshooting

### CORS Errors

If you get CORS errors when loading from a different domain:
- Make sure your server allows CORS
- Or use a browser extension to disable CORS (development only)
- Or serve the files from the same domain

### Module Not Found

If you see "Failed to fetch" errors:
- Check that your server is running
- Verify the BASE_URL is correct
- Check browser console for specific error messages

### Elements Not Classified

- Check console for errors
- Try lowering `confidenceThreshold`
- Verify elements are visible in the DOM
- Check that elements aren't in shadow DOM

## Tips

1. **Use with DevTools:** Keep console open to see real-time results
2. **Inspect Elements:** Right-click → Inspect to see `data-classification-name` attributes
3. **Export Data:** Use `exportResults()` to save results for analysis
4. **Filter Results:** Use JavaScript array methods to filter classified elements
5. **Debug Overlay:** Enable overlay to visually see classified elements

## Advanced Usage

### Custom Classifier Instance

```javascript
const classifier = new DOMClassifier({
  confidenceThreshold: 0.8,
  debug: { overlay: true }
})

const results = await classifier.classifyDOM()
```

### Classify Specific Container

```javascript
const container = document.querySelector('.product-grid')
const classifier = new DOMClassifier()
const results = await classifier.analyzeDOM(container)
```

