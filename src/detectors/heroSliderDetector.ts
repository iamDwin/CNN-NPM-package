/**
 * Hero Slider Detector - Detect hero sliders/carousels
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords } from "../core/utils.js";

export class HeroSliderDetector {
  /**
   * Detect hero slider
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural, layout } = features;

    // Check for slider/carousel classes
    const sliderKeywords = ["slider", "carousel", "swiper", "slick", "glide"];
    const hasSliderClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, sliderKeywords)
    );

    // Check if it's near top (hero position)
    const isNearTop = layout.position.top < 300;

    // Check if it's large (hero-sized)
    const isLarge = layout.width > window.innerWidth * 0.7 && layout.height > 300;

    // Check for multiple slides
    const hasMultipleSlides = this.hasMultipleSlides(features.element);

    if (hasSliderClass && isNearTop && (isLarge || hasMultipleSlides)) {
      return {
        element: features.element,
        type: "hero_slider",
        confidence: 0.85,
        selector: features.selector,
        classificationName: "hero_slider",
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Check if element contains multiple slides
   */
  private hasMultipleSlides(element: HTMLElement): boolean {
    const slides = element.querySelectorAll(
      "[class*='slide'], [class*='item'], [class*='slide-']"
    );
    return slides.length > 1;
  }
}

