/**
 * Tagger - Add classification attributes to DOM elements
 */

import { IdentifiedElement } from '../types/IdentifiedElement.js';
import { ClassifierConfig } from '../config.js';

export class Tagger {
  private config: ClassifierConfig;

  constructor(config: ClassifierConfig) {
    this.config = config;
  }

  /**
   * Tag element with classification attributes
   */
  tag(identified: IdentifiedElement): void {
    const { element, classificationName, confidence, type } = identified;

    // Add classification name attribute
    element.setAttribute(
      this.config.classAttribute,
      classificationName
    );

    // Add confidence attribute if below threshold
    if (confidence < this.config.confidenceThreshold) {
      element.setAttribute('data-confidence', confidence.toFixed(2));
      element.setAttribute('data-uncertain', 'true');
    } else if (this.config.debug.enabled) {
      // Add confidence in debug mode
      element.setAttribute('data-confidence', confidence.toFixed(2));
    }

    // Add type attribute for debugging
    if (this.config.debug.enabled) {
      element.setAttribute('data-element-type', type);
    }
  }

  /**
   * Remove all classification attributes from element
   */
  untag(element: HTMLElement): void {
    element.removeAttribute(this.config.classAttribute);
    element.removeAttribute(this.config.idAttribute);
    element.removeAttribute('data-confidence');
    element.removeAttribute('data-uncertain');
    element.removeAttribute('data-element-type');
  }

  /**
   * Remove all classification attributes from entire DOM
   */
  untagAll(root?: HTMLElement): void {
    const rootElement = root || document.body;
    const elements = rootElement.querySelectorAll(
      `[${this.config.classAttribute}]`
    );

    elements.forEach(element => {
      if (element instanceof HTMLElement) {
        this.untag(element);
      }
    });
  }
}

