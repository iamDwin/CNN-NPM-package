# Quick Start Guide

## Step 1: Build the Package

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` folder.

## Step 2: Test Locally

### Option A: Simple Test (Recommended for First Time)

1. Open `examples/simple-test.html` in your browser
2. Open browser console (F12)
3. Click "Run Classification" button
4. Check console for results
5. Inspect elements to see `data-classification-name` attributes

### Option B: Full Test Page

1. Open `examples/test.html` in your browser
2. Use the test controls in the bottom-right corner
3. Click "Classify DOM" to run classification
4. Click "Toggle Overlay" to see visual highlights
5. Click "Export Results" to download JSON/CSV

### Option C: Use a Local Server (If CORS Issues)

```bash
# Navigate to project directory
cd /path/to/CNN-NPM-PACKAGE

# Start a simple HTTP server
python -m http.server 8000
# OR
npx http-server

# Open in browser
# http://localhost:8000/examples/test.html
```

## Step 3: Verify It Works

### Check Console Output

You should see:
```
Classification Results: { total: X, confident: Y, uncertain: Z }
Elements: [...]
```

### Check DOM Attributes

In browser DevTools:
1. Right-click any element
2. Select "Inspect"
3. Look for `data-classification-name` attribute
4. Look for `data-hm-id` attribute

Example:
```html
<div class="product-tile" 
     data-classification-name="Blue Shirt Product Tile" 
     data-hm-id="abc123">
  ...
</div>
```

## Step 4: Use in Your Project

### In a Browser (ES Modules)

```html
<script type="module">
  import { classifyDOM } from './dist/index.js';
  
  const results = await classifyDOM();
  console.log(results);
</script>
```

### In a Bundler (Webpack/Vite/Rollup)

```javascript
import { classifyDOM, DOMElementClassifier } from 'dom-element-classifier';

// Quick usage
const results = await classifyDOM();

// Advanced usage
const classifier = new DOMElementClassifier({
  debug: { overlay: true }
});
const results = await classifier.classifyDOM();
```

## Common Issues

### "Cannot find module"
- Make sure you ran `npm run build`
- Check that `dist/` folder exists and has files

### "CORS error" in browser
- Use a local HTTP server (see Option C above)
- Don't open HTML file directly (file:// protocol)

### "No attributes on elements"
- Check console for errors
- Make sure classification completed successfully
- Verify elements are visible in DOM

## Next Steps

- Read [TESTING.md](./TESTING.md) for detailed testing guide
- Check [README.md](./README.md) for full API documentation
- See `examples/` folder for more examples

