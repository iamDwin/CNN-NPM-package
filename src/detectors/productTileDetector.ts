/**
 * Product Tile Detector - Detect product and collection tiles
 */

import { ElementFeatures } from '../types/ElementFeatures.js';
import { IdentifiedElement } from '../types/IdentifiedElement.js';
import { RuleBasedClassifier } from '../classifiers/ruleBasedClassifier.js';
import { PatternRecognizer } from '../core/patternRecognizer.js';

export class ProductTileDetector {
  private classifier: RuleBasedClassifier;
  private patternRecognizer: PatternRecognizer;

  constructor() {
    this.classifier = new RuleBasedClassifier();
    this.patternRecognizer = new PatternRecognizer();
  }

  /**
   * Detect product tile
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const score = this.classifier.classify(features);
    
    if (score && score.type === 'product_tile') {
      const productName = this.extractProductName(features);
      
      return {
        element: features.element,
        type: 'product_tile',
        confidence: score.confidence,
        selector: features.selector,
        classificationName: this.generateName(features, productName),
        attributes: {},
        metadata: {
          productName,
        },
      };
    }

    return null;
  }

  /**
   * Detect collection tile
   */
  detectCollection(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    const hasCollectionClass = structural.classes.some(cls =>
      cls.toLowerCase().includes('collection')
    );

    const hasImage = content.imageUrl !== null;
    const hasTitle = this.hasTitle(features);

    if (hasCollectionClass && hasImage && hasTitle) {
      const collectionName = this.extractCollectionName(features);
      
      return {
        element: features.element,
        type: 'collection_tile',
        confidence: 0.8,
        selector: features.selector,
        classificationName: this.generateCollectionName(features, collectionName),
        attributes: {},
        metadata: {
          collectionName,
        },
      };
    }

    return null;
  }

  /**
   * Extract product name
   */
  private extractProductName(features: ElementFeatures): string | undefined {
    // Look for product name in common selectors
    const nameSelectors = [
      '.product-title',
      '.product-name',
      '[data-product-name]',
      'h2',
      'h3',
      '.title',
    ];

    for (const selector of nameSelectors) {
      const element = features.element.querySelector(selector);
      if (element) {
        const text = element.textContent?.trim();
        if (text && text.length > 0 && text.length < 100) {
          return text;
        }
      }
    }

    return undefined;
  }

  /**
   * Extract collection name
   */
  private extractCollectionName(features: ElementFeatures): string | undefined {
    const nameSelectors = [
      '.collection-title',
      '.collection-name',
      '[data-collection-name]',
      'h2',
      'h3',
    ];

    for (const selector of nameSelectors) {
      const element = features.element.querySelector(selector);
      if (element) {
        const text = element.textContent?.trim();
        if (text && text.length > 0 && text.length < 100) {
          return text;
        }
      }
    }

    return undefined;
  }

  /**
   * Check if element has title
   */
  private hasTitle(features: ElementFeatures): boolean {
    const titleTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
    return titleTags.some(tag => 
      features.element.querySelector(tag) !== null ||
      features.element.tagName.toLowerCase() === tag
    );
  }

  /**
   * Generate product tile name
   */
  private generateName(features: ElementFeatures, productName?: string): string {
    if (productName) {
      const cleanName = productName
        .replace(/[^a-z0-9\s]/gi, '')
        .replace(/\s+/g, '_')
        .toLowerCase()
        .substring(0, 30);
      return `${cleanName}_product_tile`;
    }

    // Count product tiles
    const allTiles = document.querySelectorAll('[class*="product"], [class*="item"], [class*="card"]');
    const index = Array.from(allTiles).indexOf(features.element) + 1;
    return `product_tile_${index}`;
  }

  /**
   * Generate collection tile name
   */
  private generateCollectionName(features: ElementFeatures, collectionName?: string): string {
    if (collectionName) {
      const cleanName = collectionName
        .replace(/[^a-z0-9\s]/gi, '')
        .replace(/\s+/g, '_')
        .toLowerCase()
        .substring(0, 30);
      return `${cleanName}_collection_tile`;
    }

    const allCollections = document.querySelectorAll('[class*="collection"]');
    const index = Array.from(allCollections).indexOf(features.element) + 1;
    return `collection_tile_${index}`;
  }
}

