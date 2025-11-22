/**
 * Announcement Bar Detector - Detect announcement bars (typically at top of page)
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords } from "../core/utils.js";

export class AnnouncementBarDetector {
  /**
   * Detect announcement bar
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural, layout } = features;

    // Check position (very top of page)
    const isAtTop = layout.position.top < 50;

    // Check class names
    const announcementKeywords = [
      "announcement",
      "banner",
      "promo",
      "promotion",
      "alert",
      "notice",
      "topbar",
    ];
    const hasAnnouncementClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, announcementKeywords)
    );

    // Check semantic tags
    const isBanner =
      structural.ariaRole === "banner" || structural.tagName === "aside";

    // Check if it's a bar-like element (wide, short)
    const isBarShape =
      layout.width > window.innerWidth * 0.8 && layout.height < 100;

    if ((hasAnnouncementClass || isBanner) && isAtTop && isBarShape) {
      return {
        element: features.element,
        type: "announcement_bar",
        confidence: 0.85,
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
    // Count announcement bars
    const allBars = document.querySelectorAll(
      '[class*="announcement"], [class*="banner"], [class*="promo"]'
    );
    const index = Array.from(allBars).indexOf(features.element) + 1;
    return index === 1 ? "announcement_bar" : `announcement_bar_${index}`;
  }
}
