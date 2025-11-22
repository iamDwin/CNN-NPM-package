/**
 * Content Section Detector - Detect content sections
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords } from "../core/utils.js";

export class ContentSectionDetector {
  /**
   * Detect content section
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural, layout } = features;

    // Check semantic tags
    if (structural.tagName === "section" || structural.tagName === "article") {
      // Exclude hero sections
      const hasHeroClass = structural.classes.some((cls) =>
        classContainsKeywords(cls, ["hero", "banner"])
      );

      if (!hasHeroClass) {
        return {
          element: features.element,
          type: "content_section",
          confidence: 0.8,
          selector: features.selector,
          classificationName: this.generateName(features),
          attributes: {},
        };
      }
    }

    // Check for content section classes
    const contentKeywords = ["content", "section", "main-content", "article"];
    const hasContentClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, contentKeywords)
    );

    // Check if it's a substantial container
    const isSubstantial = layout.width > 400 && layout.height > 200;

    if (hasContentClass && isSubstantial) {
      return {
        element: features.element,
        type: "content_section",
        confidence: 0.7,
        selector: features.selector,
        classificationName: this.generateName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Generate classification name
   */
  private generateName(features: ElementFeatures): string {
    // Count content sections
    const allSections = document.querySelectorAll("section, article, [class*='content']");
    const index = Array.from(allSections).indexOf(features.element) + 1;
    return index === 1 ? "content_section" : `content_section_${index}`;
  }
}

