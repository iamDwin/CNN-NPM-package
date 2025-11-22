/**
 * CTA Detector - Detect call-to-action buttons
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { RuleBasedClassifier } from "../classifiers/ruleBasedClassifier.js";
import { normalizeText } from "../core/utils.js";

export class CTADetector {
  private classifier: RuleBasedClassifier;

  constructor() {
    this.classifier = new RuleBasedClassifier();
  }

  /**
   * Detect CTA buttons
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const score = this.classifier.classify(features);

    if (score && score.type === "cta_button") {
      const label = this.extractButtonLabel(features);

      return {
        element: features.element,
        type: "cta_button",
        confidence: score.confidence,
        selector: features.selector,
        classificationName: this.generateName(features, label),
        attributes: {},
        metadata: {
          buttonLabel: label,
        },
      };
    }

    return null;
  }

  /**
   * Extract button label
   */
  private extractButtonLabel(features: ElementFeatures): string | undefined {
    const text = normalizeText(features.content.innerText);
    if (text.length > 0 && text.length < 50) {
      return text;
    }
    return undefined;
  }

  /**
   * Generate classification name
   */
  private generateName(features: ElementFeatures, label?: string): string {
    if (label) {
      // Clean label for use in name
      const cleanLabel = label
        .replace(/[^a-z0-9\s]/gi, "")
        .replace(/\s+/g, "_")
        .toLowerCase()
        .substring(0, 30);
      return `${cleanLabel}_button_1`;
    }

    // Count CTAs on page
    const allButtons = document.querySelectorAll("button, a.button, a.btn");
    const index = Array.from(allButtons).indexOf(features.element) + 1;
    return `cta_button_${index}`;
  }
}
