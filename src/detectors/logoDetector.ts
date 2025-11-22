/**
 * Logo Detector - Detect logos in header and footer
 */

import { ElementFeatures } from '../types/ElementFeatures.js';
import { IdentifiedElement } from '../types/IdentifiedElement.js';
import { RuleBasedClassifier } from '../classifiers/ruleBasedClassifier.js';

export class LogoDetector {
  private classifier: RuleBasedClassifier;

  constructor() {
    this.classifier = new RuleBasedClassifier();
  }

  /**
   * Detect logo elements
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const score = this.classifier.classify(features);
    
    if (score && (score.type === 'header_logo' || score.type === 'icon')) {
      return {
        element: features.element,
        type: score.type,
        confidence: score.confidence,
        selector: features.selector,
        classificationName: this.generateName(features, score.type),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Generate classification name
   */
  private generateName(features: ElementFeatures, type: string): string {
    // Check if in header or footer
    const parent = features.element.parentElement;
    let location = 'header';
    
    if (parent) {
      const parentTag = parent.tagName.toLowerCase();
      const parentClasses = parent.className.toLowerCase();
      
      if (parentTag === 'footer' || parentClasses.includes('footer')) {
        location = 'footer';
      } else if (parentTag === 'header' || parentClasses.includes('header')) {
        location = 'header';
      }
    }

    return `${location}_logo`;
  }
}

