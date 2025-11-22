/**
 * Icon Detector - Detect icons (hamburger, search, cart, social)
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords } from "../core/utils.js";

export class IconDetector {
  /**
   * Detect icon type
   */
  detect(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    // Check if it's an icon element
    if (!this.isIcon(features)) {
      return null;
    }

    // Detect specific icon types
    const searchIcon = this.detectSearchIcon(features);
    if (searchIcon) return searchIcon;

    const cartIcon = this.detectCartIcon(features);
    if (cartIcon) return cartIcon;

    const socialIcon = this.detectSocialIcon(features);
    if (socialIcon) return socialIcon;

    // Generic icon
    return {
      element: features.element,
      type: "icon",
      confidence: 0.7,
      selector: features.selector,
      classificationName: "icon",
      attributes: {},
    };
  }

  /**
   * Check if element is an icon
   */
  private isIcon(features: ElementFeatures): boolean {
    const { structural, content } = features;

    // SVG elements
    if (structural.tagName === "svg") {
      return true;
    }

    // Elements with icon font classes
    if (content.hasIconClasses) {
      return true;
    }

    // Small images that might be icons
    if (
      structural.tagName === "img" &&
      features.layout.width < 50 &&
      features.layout.height < 50
    ) {
      return true;
    }

    // Elements with icon-related classes
    const iconKeywords = ["icon", "ico", "svg"];
    return structural.classes.some((cls) =>
      classContainsKeywords(cls, iconKeywords)
    );
  }

  /**
   * Detect search icon
   */
  private detectSearchIcon(
    features: ElementFeatures
  ): IdentifiedElement | null {
    const { structural, content } = features;

    const searchKeywords = ["search", "magnify", "find"];
    const hasSearchClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, searchKeywords)
    );

    const ariaLabel = features.element.getAttribute("aria-label") || "";
    const hasSearchAria = searchKeywords.some((keyword) =>
      ariaLabel.toLowerCase().includes(keyword)
    );

    if (hasSearchClass || hasSearchAria) {
      return {
        element: features.element,
        type: "header_search_icon",
        confidence: 0.85,
        selector: features.selector,
        classificationName: "header_search_icon",
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect cart icon
   */
  private detectCartIcon(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    const cartKeywords = ["cart", "basket", "bag", "shopping"];
    const hasCartClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, cartKeywords)
    );

    const ariaLabel = features.element.getAttribute("aria-label") || "";
    const hasCartAria = cartKeywords.some((keyword) =>
      ariaLabel.toLowerCase().includes(keyword)
    );

    if (hasCartClass || hasCartAria) {
      return {
        element: features.element,
        type: "header_cart_icon",
        confidence: 0.85,
        selector: features.selector,
        classificationName: "header_cart_icon",
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect social media icon
   */
  private detectSocialIcon(
    features: ElementFeatures
  ): IdentifiedElement | null {
    const { structural, content } = features;

    const socialPlatforms = [
      "facebook",
      "twitter",
      "instagram",
      "linkedin",
      "youtube",
      "pinterest",
      "tiktok",
      "snapchat",
    ];

    const href = (features.element as HTMLAnchorElement).href || "";
    const classes = structural.classes.join(" ").toLowerCase();

    const platform = socialPlatforms.find(
      (platform) => href.includes(platform) || classes.includes(platform)
    );

    if (platform) {
      return {
        element: features.element,
        type: "social_link",
        confidence: 0.9,
        selector: features.selector,
        classificationName: `${platform}_link`,
        attributes: {},
        metadata: {
          platform: platform,
        },
      };
    }

    return null;
  }
}
