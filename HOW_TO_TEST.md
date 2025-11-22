# How to Test the Package

## Quick Start (3 Steps)

### 1. Build the Package
```bash
npm run build
```

### 2. Start a Local Server
```bash
# Option A: Use the test script
./test-local.sh

# Option B: Use Python
python -m http.server 8000

# Option C: Use Node.js
npx http-server -p 8000
```

### 3. Open Test Page
Open in your browser:
- **Full test page**: `http://localhost:8000/examples/test.html`
- **Simple test**: `http://localhost:8000/examples/simple-test.html`

## What to Expect

### Console Output
You should see classification results like:
```javascript
{
  total: 45,
  confident: 38,
  uncertain: 7,
  summary: {
    header: 1,
    footer: 1,
    product_tile: 3,
    button: 8,
    // ... etc
  },
  elements: [...]
}
```

### DOM Attributes
Inspect any element and you should see:
```html
<div data-classification-name="Blue Shirt Product Tile" 
     data-hm-id="abc123xyz">
  ...
</div>
```

### Visual Overlay (if enabled)
Elements will be highlighted with colored borders and labels showing:
- Classification name
- Confidence percentage

## Testing Checklist

- [ ] Package builds without errors
- [ ] Test page loads without console errors
- [ ] Classification runs successfully
- [ ] Elements have `data-classification-name` attributes
- [ ] Elements have `data-hm-id` attributes
- [ ] Debug overlay works (if enabled)
- [ ] Console shows classification statistics
- [ ] Different element types are identified correctly

## Troubleshooting

### "Cannot find module" error
- Make sure you ran `npm run build`
- Check that `dist/` folder exists

### CORS error
- Don't open HTML file directly (file://)
- Use a local HTTP server instead

### No attributes on elements
- Check browser console for errors
- Verify classification completed successfully
- Make sure elements are visible in DOM

### Overlay not showing
- Enable overlay in config: `debug: { overlay: true }`
- Check browser console for errors
- Make sure classification ran successfully

## Advanced Testing

### Test Specific Elements
```javascript
import { classifyElement } from '../dist/index.js';

const logo = document.querySelector('header img');
const result = await classifyElement(logo);
console.log(result);
```

### Test with Custom Config
```javascript
import { classifyDOM } from '../dist/index.js';

const results = await classifyDOM({
  confidenceThreshold: 0.5,
  debug: {
    enabled: true,
    overlay: true,
    logging: true
  }
});
```

### Export Results
```javascript
import { DOMElementClassifier } from '../dist/index.js';

const classifier = new DOMElementClassifier();
const results = await classifier.classifyDOM();

// Export as JSON
const json = classifier.export(results, { format: 'json' });
console.log(json);

// Export as CSV  
const csv = classifier.export(results, { format: 'csv' });
console.log(csv);
```

## Files Created for Testing

- `examples/test.html` - Comprehensive test page with all element types
- `examples/simple-test.html` - Minimal test page
- `test-local.sh` - Script to build and start server
- `TESTING.md` - Detailed testing guide
- `QUICK_START.md` - Quick start guide

## Next Steps

After testing:
1. Verify all element types are detected correctly
2. Check naming conventions are followed
3. Test on different websites
4. Verify performance on large DOMs
5. Test edge cases (empty pages, single elements, etc.)

