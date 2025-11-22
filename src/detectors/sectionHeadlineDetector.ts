/**
 * Section Headline Detector - Detect section headlines (non-hero)
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";

export class SectionHeadlineDetector {
  /**
   * Detect section headline
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural } = features;

    const titleTags = ["h1", "h2", "h3", "h4", "h5", "h6"];
    if (!titleTags.includes(structural.tagName)) {
      return null;
    }

    // Exclude hero headlines (they're handled by hero detector)
    const isInHero = this.isInHeroSection(features.element);
    if (isInHero) {
      return null;
    }

    return {
      element: features.element,
      type: "section_headline",
      confidence: 0.8,
      selector: features.selector,
      classificationName: this.generateHeadlineName(features),
      attributes: {},
    };
  }

  /**
   * Check if element is in hero section
   */
  private isInHeroSection(element: HTMLElement): boolean {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const tag = current.tagName.toLowerCase();
      const classes = current.className.toLowerCase();

      if (tag === "section" && classes.includes("hero")) {
        return true;
      }

      current = current.parentElement;
    }
    return false;
  }

  /**
   * Generate headline name
   */
  private generateHeadlineName(features: ElementFeatures): string {
    // Count all section headlines
    const allHeadlines = document.querySelectorAll("h1, h2, h3, h4, h5, h6");
    const headlines = Array.from(allHeadlines).filter((headline) => {
      // Exclude hero headlines
      let current: HTMLElement | null = headline as HTMLElement;
      while (current && current !== document.body) {
        const tag = current.tagName.toLowerCase();
        const classes = current.className.toLowerCase();
        if (tag === "section" && classes.includes("hero")) {
          return false;
        }
        current = current.parentElement;
      }
      return true;
    });

    const index = headlines.indexOf(features.element) + 1;
    return `section_headline_${index}`;
  }
}

