/**
 * Button Detector - Detect specialized button types
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords, normalizeText } from "../core/utils.js";

export class ButtonDetector {
  /**
   * Detect zoom button
   */
  detectZoomButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const zoomKeywords = ["zoom", "magnify", "enlarge", "expand"];
    const hasZoomClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, zoomKeywords)
    );

    const ariaLabel = features.element.getAttribute("aria-label") || "";
    const hasZoomAria = zoomKeywords.some((keyword) =>
      ariaLabel.toLowerCase().includes(keyword)
    );

    const text = normalizeText(content.innerText);
    const hasZoomText = zoomKeywords.some((keyword) => text.includes(keyword));

    if (hasZoomClass || hasZoomAria || hasZoomText) {
      return {
        element: features.element,
        type: "button",
        confidence: 0.85,
        selector: features.selector,
        classificationName: this.generateZoomButtonName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect Add To Cart button (specific, not generic CTA)
   */
  detectAddToCartButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const addToCartKeywords = [
      "add to cart",
      "add to bag",
      "add to basket",
      "buy now",
      "purchase",
    ];
    const text = normalizeText(content.innerText);
    const hasAddToCartText = addToCartKeywords.some((keyword) =>
      text.includes(keyword)
    );

    const hasAddToCartClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["add-to-cart", "addtocart", "atc", "buy"])
    );

    if (hasAddToCartText || hasAddToCartClass) {
      return {
        element: features.element,
        type: "cta_button",
        confidence: 0.95,
        selector: features.selector,
        classificationName: this.generateAddToCartButtonName(features),
        attributes: {},
        metadata: {
          buttonLabel: text || undefined,
        },
      };
    }

    return null;
  }

  /**
   * Detect slider navigation next button
   */
  detectSliderNavNextButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const nextKeywords = ["next", "forward", "right", "arrow-right", "chevron-right"];
    const hasNextClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, nextKeywords)
    );

    const ariaLabel = features.element.getAttribute("aria-label") || "";
    const hasNextAria = nextKeywords.some((keyword) =>
      ariaLabel.toLowerCase().includes(keyword)
    );

    const isInSlider = this.isInSlider(features.element);

    if ((hasNextClass || hasNextAria) && isInSlider) {
      return {
        element: features.element,
        type: "button",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateSliderNavNextButtonName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect slider navigation previous button
   */
  detectSliderNavPreviousButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const prevKeywords = ["prev", "previous", "back", "left", "arrow-left", "chevron-left"];
    const hasPrevClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, prevKeywords)
    );

    const ariaLabel = features.element.getAttribute("aria-label") || "";
    const hasPrevAria = prevKeywords.some((keyword) =>
      ariaLabel.toLowerCase().includes(keyword)
    );

    const isInSlider = this.isInSlider(features.element);

    if ((hasPrevClass || hasPrevAria) && isInSlider) {
      return {
        element: features.element,
        type: "button",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateSliderNavPreviousButtonName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect quantity selector plus button
   */
  detectQuantitySelectorPlusButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "button") {
      return null;
    }

    const plusKeywords = ["plus", "+", "increase", "increment", "add"];
    const hasPlusClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, plusKeywords)
    );

    const text = normalizeText(content.innerText);
    const hasPlusText = plusKeywords.some((keyword) => text.includes(keyword));

    const isNearQuantityInput = this.isNearQuantityInput(features.element);

    if ((hasPlusClass || hasPlusText || text === "+") && isNearQuantityInput) {
      return {
        element: features.element,
        type: "button",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateQuantitySelectorPlusButtonName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect quantity selector minus button
   */
  detectQuantitySelectorMinusButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "button") {
      return null;
    }

    const minusKeywords = ["minus", "-", "decrease", "decrement", "remove", "subtract"];
    const hasMinusClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, minusKeywords)
    );

    const text = normalizeText(content.innerText);
    const hasMinusText = minusKeywords.some((keyword) => text.includes(keyword));

    const isNearQuantityInput = this.isNearQuantityInput(features.element);

    if ((hasMinusClass || hasMinusText || text === "-") && isNearQuantityInput) {
      return {
        element: features.element,
        type: "button",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateQuantitySelectorMinusButtonName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect generic button with label
   */
  detectGenericButton(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const text = normalizeText(content.innerText);
    if (text.length > 0 && text.length < 50) {
      return {
        element: features.element,
        type: "button",
        confidence: 0.6,
        selector: features.selector,
        classificationName: this.generateGenericButtonName(features, text),
        attributes: {},
        metadata: {
          buttonLabel: text,
        },
      };
    }

    return {
      element: features.element,
      type: "button",
      confidence: 0.6,
      selector: features.selector,
      classificationName: this.generateGenericButtonName(features),
      attributes: {},
    };
  }

  /**
   * Check if element is in a slider
   */
  private isInSlider(element: HTMLElement): boolean {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const sliderKeywords = ["slider", "carousel", "swiper", "slick"];
      if (sliderKeywords.some((keyword) => classes.includes(keyword))) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  /**
   * Check if element is near quantity input
   */
  private isNearQuantityInput(element: HTMLElement): boolean {
    const parent = element.parentElement;
    if (!parent) return false;

    const quantityInputs = parent.querySelectorAll(
      'input[type="number"], [class*="quantity"], [class*="qty"]'
    );
    return quantityInputs.length > 0;
  }

  /**
   * Generate zoom button name
   */
  private generateZoomButtonName(features: ElementFeatures): string {
    const zoomButtons = document.querySelectorAll('[class*="zoom"], [aria-label*="zoom" i]');
    const index = Array.from(zoomButtons).indexOf(features.element) + 1;
    return `zoom_button_${index}`;
  }

  /**
   * Generate Add To Cart button name
   */
  private generateAddToCartButtonName(features: ElementFeatures): string {
    const addToCartButtons = document.querySelectorAll(
      '[class*="add-to-cart"], [class*="addtocart"], button:has-text("add to cart" i)'
    );
    const index = Array.from(addToCartButtons).indexOf(features.element) + 1;
    return index === 1 ? "add_to_cart_button_1" : `add_to_cart_button_${index}`;
  }

  /**
   * Generate slider nav next button name
   */
  private generateSliderNavNextButtonName(features: ElementFeatures): string {
    const slider = this.findSlider(features.element);
    if (!slider) return "slider_nav_next_button_1";

    const nextButtons = slider.querySelectorAll('[class*="next"], [aria-label*="next" i]');
    const index = Array.from(nextButtons).indexOf(features.element) + 1;
    return `slider_nav_next_button_${index}`;
  }

  /**
   * Generate slider nav previous button name
   */
  private generateSliderNavPreviousButtonName(features: ElementFeatures): string {
    const slider = this.findSlider(features.element);
    if (!slider) return "slider_nav_previous_button_1";

    const prevButtons = slider.querySelectorAll('[class*="prev"], [aria-label*="prev" i]');
    const index = Array.from(prevButtons).indexOf(features.element) + 1;
    return `slider_nav_previous_button_${index}`;
  }

  /**
   * Generate quantity selector plus button name
   */
  private generateQuantitySelectorPlusButtonName(features: ElementFeatures): string {
    const quantitySelectors = document.querySelectorAll('[class*="quantity"]');
    const index = Array.from(quantitySelectors).indexOf(features.element.parentElement || features.element) + 1;
    return `quantity_selector_plus_button_${index}`;
  }

  /**
   * Generate quantity selector minus button name
   */
  private generateQuantitySelectorMinusButtonName(features: ElementFeatures): string {
    const quantitySelectors = document.querySelectorAll('[class*="quantity"]');
    const index = Array.from(quantitySelectors).indexOf(features.element.parentElement || features.element) + 1;
    return `quantity_selector_minus_button_${index}`;
  }

  /**
   * Generate generic button name
   */
  private generateGenericButtonName(features: ElementFeatures, label?: string): string {
    if (label) {
      const cleanLabel = label
        .replace(/[^a-z0-9\s]/gi, "")
        .replace(/\s+/g, "_")
        .toLowerCase()
        .substring(0, 30);
      const allButtons = document.querySelectorAll("button, a.button, a.btn");
      const index = Array.from(allButtons).indexOf(features.element) + 1;
      return `${cleanLabel}_button_${index}`;
    }

    const allButtons = document.querySelectorAll("button, a.button, a.btn");
    const index = Array.from(allButtons).indexOf(features.element) + 1;
    return `button_${index}`;
  }

  /**
   * Find slider parent
   */
  private findSlider(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const sliderKeywords = ["slider", "carousel", "swiper", "slick"];
      if (sliderKeywords.some((keyword) => classes.includes(keyword))) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }
}

