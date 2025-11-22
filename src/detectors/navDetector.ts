/**
 * Nav Detector - Detect navigation elements
 */

import { ElementFeatures } from '../types/ElementFeatures.js';
import { IdentifiedElement } from '../types/IdentifiedElement.js';
import { RuleBasedClassifier } from '../classifiers/ruleBasedClassifier.js';
import { PatternRecognizer } from '../core/patternRecognizer.js';

export class NavDetector {
  private classifier: RuleBasedClassifier;
  private patternRecognizer: PatternRecognizer;

  constructor() {
    this.classifier = new RuleBasedClassifier();
    this.patternRecognizer = new PatternRecognizer();
  }

  /**
   * Detect navigation elements
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const score = this.classifier.classify(features);
    
    if (score && score.type === 'menu_link') {
      const label = this.extractMenuLabel(features);
      const location = this.determineLocation(features);
      
      return {
        element: features.element,
        type: 'menu_link',
        confidence: score.confidence,
        selector: features.selector,
        classificationName: this.generateName(features, label, location),
        attributes: {},
        metadata: {
          menuLabel: label,
        },
      };
    }

    return null;
  }

  /**
   * Detect hamburger menu button
   */
  detectHamburgerButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== 'button' && structural.tagName !== 'a') {
      return null;
    }

    // Check for hamburger icon indicators
    const hasMenuIcon = content.hasIconClasses || 
                       content.iconFonts.length > 0 ||
                       structural.classes.some(cls => 
                         cls.toLowerCase().includes('menu') ||
                         cls.toLowerCase().includes('hamburger') ||
                         cls.toLowerCase().includes('nav-toggle')
                       );

    const ariaLabel = features.element.getAttribute('aria-label') || '';
    const hasMenuAria = ariaLabel.toLowerCase().includes('menu') ||
                       ariaLabel.toLowerCase().includes('navigation');

    if (hasMenuIcon || hasMenuAria) {
      return {
        element: features.element,
        type: 'header_nav_button',
        confidence: 0.85,
        selector: features.selector,
        classificationName: 'header_nav_button',
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Extract menu label
   */
  private extractMenuLabel(features: ElementFeatures): string | undefined {
    const text = features.content.innerText.trim();
    if (text.length > 0 && text.length < 50) {
      return text;
    }
    return undefined;
  }

  /**
   * Determine if link is in header or footer
   */
  private determineLocation(features: ElementFeatures): 'header' | 'footer' {
    let current: HTMLElement | null = features.element;
    
    while (current) {
      const tag = current.tagName.toLowerCase();
      const classes = current.className.toLowerCase();
      
      if (tag === 'footer' || classes.includes('footer')) {
        return 'footer';
      }
      if (tag === 'header' || classes.includes('header')) {
        return 'header';
      }
      
      current = current.parentElement;
    }

    // Default to header if near top
    if (features.layout.position.top < 100) {
      return 'header';
    }

    return 'header';
  }

  /**
   * Generate classification name
   */
  private generateName(features: ElementFeatures, label?: string, location: 'header' | 'footer' = 'header'): string {
    if (label) {
      const cleanLabel = label
        .replace(/[^a-z0-9\s]/gi, '')
        .replace(/\s+/g, '_')
        .toLowerCase()
        .substring(0, 30);
      
      if (location === 'footer') {
        return `${cleanLabel}_footer_link`;
      }
      return `${cleanLabel}_menu_link`;
    }

    if (location === 'footer') {
      return 'footer_link';
    }
    return 'menu_link';
  }
}

