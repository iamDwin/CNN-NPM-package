/**
 * Console Snippet - Paste this into any website's browser console
 * 
 * Usage:
 * 1. Open any website
 * 2. Open browser console (F12 or Cmd+Option+I)
 * 3. Paste this entire script
 * 4. Run: classifyPage()
 */

(async function() {
  // Configuration - adjust as needed
  const BASE_URL = 'http://localhost:8000/dist'; // Change this to your server URL or CDN
  
  // Load the classifier module
  const { classifyDOM, DOMElementClassifier } = await import(`${BASE_URL}/index.js`);
  
  // Make it available globally
  window.DOMClassifier = DOMElementClassifier;
  window.classifyDOM = classifyDOM;
  
  // Helper function to classify the current page
  window.classifyPage = async function(options = {}) {
    console.log('🔍 Starting classification...');
    
    const config = {
      debug: {
        enabled: true,
        overlay: true,
        logging: true
      },
      confidenceThreshold: 0.7,
      ...options
    };
    
    try {
      const results = await classifyDOM(config);
      
      console.log('✅ Classification complete!');
      console.log('📊 Results:', {
        total: results.total,
        confident: results.confident,
        uncertain: results.uncertain,
        summary: results.summary
      });
      
      // Show tagged elements
      const tagged = document.querySelectorAll('[data-classification-name]');
      console.log(`🏷️  Found ${tagged.length} tagged elements`);
      
      // Show first 10 elements
      console.log('📋 Sample elements:');
      Array.from(tagged).slice(0, 10).forEach((el, idx) => {
        console.log(`${idx + 1}. ${el.getAttribute('data-classification-name')}`, el);
      });
      
      // Return results for further inspection
      return results;
    } catch (error) {
      console.error('❌ Classification error:', error);
      throw error;
    }
  };
  
  // Helper function to inspect a specific element
  window.inspectElement = async function(selector) {
    const element = document.querySelector(selector);
    if (!element) {
      console.error(`Element not found: ${selector}`);
      return null;
    }
    
    const classifier = new DOMElementClassifier();
    const result = await classifier.classifyElement(element);
    
    console.log('🔍 Element classification:', {
      selector: selector,
      type: result?.type,
      name: result?.classificationName,
      confidence: result?.confidence,
      element: result?.element
    });
    
    return result;
  };
  
  // Helper function to export results
  window.exportResults = function(results) {
    if (!results) {
      console.error('No results to export. Run classifyPage() first.');
      return;
    }
    
    const json = JSON.stringify(results, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'classification-results.json';
    a.click();
    URL.revokeObjectURL(url);
    
    console.log('📥 Results exported as JSON');
  };
  
  // Helper function to toggle overlay
  window.toggleOverlay = function() {
    const overlay = document.getElementById('dom-classifier-overlay');
    if (overlay) {
      overlay.remove();
      console.log('👁️  Overlay disabled');
    } else {
      console.log('👁️  Overlay already disabled. Run classifyPage() to enable.');
    }
  };
  
  console.log('✅ DOM Element Classifier loaded!');
  console.log('📝 Available functions:');
  console.log('  - classifyPage() - Classify entire page');
  console.log('  - inspectElement(selector) - Classify specific element');
  console.log('  - exportResults(results) - Export results as JSON');
  console.log('  - toggleOverlay() - Toggle debug overlay');
  console.log('');
  console.log('🚀 Run: classifyPage()');
})();

