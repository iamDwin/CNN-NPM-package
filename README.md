# DOM Element Classifier

Automatically identifies and classifies DOM elements for heatmap platforms. Tags elements with `data-classification-name` and `data-hm-id` attributes.

## Installation

```bash
npm install dom-element-classifier
```

## Usage

### Basic Usage

```typescript
import { classifyDOM } from "dom-element-classifier";

// Classify entire DOM
const results = await classifyDOM();

console.log(`Found ${results.total} elements`);
console.log(`${results.confident} confident classifications`);
```

### Advanced Usage

```typescript
import DOMElementClassifier from "dom-element-classifier";

const classifier = new DOMElementClassifier({
  confidenceThreshold: 0.7,
  debug: {
    enabled: true,
    overlay: true,
  },
});

// Classify DOM
const results = await classifier.classifyDOM();

// Classify single element
const element = document.querySelector(".my-button");
const identified = await classifier.classifyElement(element);

// Enable debug overlay
classifier.enableDebugOverlay();

// Export results
const json = classifier.export(results, { format: "json" });
const csv = classifier.export(results, { format: "csv" });
```

## Configuration

```typescript
{
  classAttribute: 'data-classification-name',
  idAttribute: 'data-hm-id',
  confidenceThreshold: 0.7,
  visualClassification: {
    enabled: false,
    screenshotSelectors: ['.logo', '[data-logo]'],
  },
  mlModel: {
    enabled: false,
  },
  debug: {
    enabled: false,
    overlay: false,
    logging: false,
  },
}
```

## Classification Taxonomy

The package identifies and classifies elements according to a comprehensive taxonomy including:

- Structural sections (headers, footers, hero sections)
- Header elements (logos, nav buttons, search bars)
- Footer elements (links, social icons)
- Hero section elements (headlines, images, videos, buttons)
- Product tiles and elements
- Collection tiles
- Product page elements
- FAQ elements
- Global elements (buttons, links, images, videos, forms)

## Testing

### Quick Test

1. **Build the package:**

   ```bash
   npm run build
   ```

2. **Open a test HTML file:**

   - Use `examples/test.html` for a comprehensive test page
   - Use `examples/simple-test.html` for a minimal test

3. **Run in browser:**
   - Open the HTML file in a browser (may need a local server for ES modules)
   - Open browser console to see results
   - Click "Run Classification" button
   - Inspect elements to see `data-classification-name` and `data-hm-id` attributes

### Using a Local Server

If you encounter CORS issues with ES modules, use a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using VS Code
# Install "Live Server" extension and right-click HTML file → "Open with Live Server"
```

Then open `http://localhost:8000/examples/test.html`

### Verify Results

1. **Check Console:** Should show classification statistics
2. **Inspect Elements:** Right-click → Inspect → Look for `data-classification-name` attribute
3. **Debug Overlay:** Elements should be highlighted (if enabled)

See [TESTING.md](./TESTING.md) for detailed testing instructions.

## Console Usage (Classify Any Website)

You can use the classifier on **any website** via the browser console:

1. **Start your local server:**

   ```bash
   python3 -m http.server 8000
   ```

2. **Open any website** (e.g., https://example.com)

3. **Open browser console** (F12 or Cmd+Option+I)

4. **Load the snippet:**

   - Open `examples/console-loader.html` and click "Copy Snippet"
   - Or copy the code from `examples/console-snippet.js`
   - Paste into console and press Enter

5. **Run classification:**
   ```javascript
   classifyPage();
   ```

**Available console functions:**

- `classifyPage()` - Classify entire page
- `inspectElement(selector)` - Classify specific element
- `exportResults(results)` - Export results as JSON
- `toggleOverlay()` - Toggle debug overlay

See [examples/CONSOLE_USAGE.md](./examples/CONSOLE_USAGE.md) for detailed console usage guide.

## License

MIT
