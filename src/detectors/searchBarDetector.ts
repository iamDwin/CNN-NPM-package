/**
 * Search Bar Detector - Detect search input bars
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords } from "../core/utils.js";

export class SearchBarDetector {
  /**
   * Detect search bar
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural } = features;

    // Check if it's an input element
    if (structural.tagName !== "input" && structural.tagName !== "form") {
      return null;
    }

    // Check for search input type
    if (structural.tagName === "input") {
      const input = features.element as HTMLInputElement;
      if (input.type === "search" || input.type === "text") {
        const placeholder = input.placeholder?.toLowerCase() || "";
        const name = input.name?.toLowerCase() || "";
        const id = input.id?.toLowerCase() || "";

        const searchKeywords = ["search", "find", "query"];
        const hasSearchIndicator =
          searchKeywords.some((keyword) =>
            placeholder.includes(keyword) ||
            name.includes(keyword) ||
            id.includes(keyword)
          ) ||
          structural.classes.some((cls) =>
            classContainsKeywords(cls, searchKeywords)
          );

        if (hasSearchIndicator) {
          return {
            element: features.element,
            type: "header_search_bar",
            confidence: 0.9,
            selector: features.selector,
            classificationName: "header_search_bar",
            attributes: {},
          };
        }
      }
    }

    // Check for search form
    if (structural.tagName === "form") {
      const searchKeywords = ["search", "find"];
      const hasSearchClass = structural.classes.some((cls) =>
        classContainsKeywords(cls, searchKeywords)
      );

      const hasSearchInput = features.element.querySelector('input[type="search"], input[type="text"][placeholder*="search" i]') !== null;

      if (hasSearchClass || hasSearchInput) {
        return {
          element: features.element,
          type: "header_search_bar",
          confidence: 0.85,
          selector: features.selector,
          classificationName: "header_search_bar",
          attributes: {},
        };
      }
    }

    return null;
  }
}

