/**
 * Link Detector - Detect links with and without labels
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { normalizeText } from "../core/utils.js";

export class LinkDetector {
  /**
   * Detect link with label
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural } = features;

    if (structural.tagName !== "a") {
      return null;
    }

    const text = normalizeText(features.content.innerText);
    const anchorElement = features.element as HTMLAnchorElement;
    const href = anchorElement.href || "";

    // Skip if it's already detected as something else (social link, menu link, etc.)
    // This will be handled by the identity engine ordering

    if (text.length > 0 && text.length < 100) {
      return {
        element: features.element,
        type: "link",
        confidence: 0.7,
        selector: features.selector,
        classificationName: this.generateLinkName(features, text),
        attributes: {},
        metadata: {
          linkLabel: text,
        },
      };
    }

    // Link without clear label
    return {
      element: features.element,
      type: "link",
      confidence: 0.6,
      selector: features.selector,
      classificationName: this.generateLinkName(features),
      attributes: {},
    };
  }

  /**
   * Generate link name
   */
  private generateLinkName(features: ElementFeatures, label?: string): string {
    if (label) {
      const cleanLabel = label
        .replace(/[^a-z0-9\s]/gi, "")
        .replace(/\s+/g, "_")
        .toLowerCase()
        .substring(0, 30);

      const allLinks = Array.from(document.querySelectorAll("a")) as HTMLElement[];
      const index = allLinks.indexOf(features.element) + 1;
      return `${cleanLabel}_link_${index}`;
    }

    const allLinks = Array.from(document.querySelectorAll("a")) as HTMLElement[];
    const index = allLinks.indexOf(features.element) + 1;
    return `link_${index}`;
  }
}

