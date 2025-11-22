/**
 * Review Star Detector - Detect review/rating stars
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords } from "../core/utils.js";

export class ReviewStarDetector {
  /**
   * Detect review star
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural, layout } = features;

    // Check for star indicators
    const starKeywords = ["star", "rating", "review", "rate"];
    const hasStarClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, starKeywords)
    );

    // Check for star symbols in content
    const hasStarSymbol =
      features.content.innerText.includes("★") ||
      features.content.innerText.includes("⭐") ||
      features.content.innerText.includes("*");

    // Check for SVG stars
    const isSVGStar = structural.tagName === "svg" && this.isStarSVG(features.element);

    // Stars are typically small
    const isSmall = layout.width < 50 && layout.height < 50;

    if ((hasStarClass || hasStarSymbol || isSVGStar) && isSmall) {
      return {
        element: features.element,
        type: "review_star",
        confidence: 0.85,
        selector: features.selector,
        classificationName: this.generateStarName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Check if SVG is a star
   */
  private isStarSVG(element: HTMLElement): boolean {
    if (element.tagName !== "svg") return false;

    // Check for star-related paths or classes
    const paths = element.querySelectorAll("path");
    const hasStarPath = Array.from(paths).some((path) => {
      const d = path.getAttribute("d") || "";
      // Star paths typically have multiple points
      return d.split("L").length > 5;
    });

    const classes = element.className.toLowerCase();
    const hasStarClass = classes.includes("star") || classes.includes("rating");

    return hasStarPath || hasStarClass;
  }

  /**
   * Generate review star name
   */
  private generateStarName(features: ElementFeatures): string {
    // Find review/rating container
    const reviewContainer = this.findReviewContainer(features.element);
    if (!reviewContainer) {
      const allStars = document.querySelectorAll('[class*="star"], [class*="rating"]');
      const index = Array.from(allStars).indexOf(features.element) + 1;
      return `review_star_${index}`;
    }

    const stars = reviewContainer.querySelectorAll('[class*="star"], svg');
    const index = Array.from(stars).indexOf(features.element) + 1;
    return `review_star_${index}`;
  }

  /**
   * Find review container
   */
  private findReviewContainer(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const reviewKeywords = ["review", "rating", "star"];
      if (reviewKeywords.some((keyword) => classes.includes(keyword))) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }
}

