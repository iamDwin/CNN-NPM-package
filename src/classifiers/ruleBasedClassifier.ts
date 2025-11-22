/**
 * Rule-Based Classifier - Fast heuristic classification using DOM semantics
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { ElementType, ClassificationScore } from "../types/IdentifiedElement.js";
import { classContainsKeywords, normalizeText } from "../core/utils.js";

export class RuleBasedClassifier {
  /**
   * Classify element using rule-based heuristics
   */
  classify(features: ElementFeatures): ClassificationScore | null {
    const { structural, layout, content } = features;

    // Try specific detectors first
    const logo = this.detectLogo(features);
    if (logo) return logo;

    const hero = this.detectHero(features);
    if (hero) return hero;

    const cta = this.detectCTA(features);
    if (cta) return cta;

    const nav = this.detectNavigation(features);
    if (nav) return nav;

    const header = this.detectHeader(features);
    if (header) return header;

    const footer = this.detectFooter(features);
    if (footer) return footer;

    const productTile = this.detectProductTile(features);
    if (productTile) return productTile;

    // Generic classifications
    if (structural.tagName === "button") {
      return { type: "button", confidence: 0.6, source: "rule" };
    }

    if (structural.tagName === "a") {
      return { type: "link", confidence: 0.6, source: "rule" };
    }

    if (structural.tagName === "img") {
      return { type: "image", confidence: 0.7, source: "rule" };
    }

    if (structural.tagName === "video") {
      return { type: "video", confidence: 0.8, source: "rule" };
    }

    if (structural.tagName === "iframe") {
      return { type: "iframe", confidence: 0.8, source: "rule" };
    }

    if (structural.tagName === "form") {
      return { type: "form", confidence: 0.8, source: "rule" };
    }

    return null;
  }

  /**
   * Detect logo
   */
  private detectLogo(features: ElementFeatures): ClassificationScore | null {
    const { structural, layout, content } = features;

    // Check tag
    if (structural.tagName !== "img" && structural.tagName !== "svg") {
      return null;
    }

    // Check class names
    const logoKeywords = ["logo", "brand", "branding"];
    const hasLogoClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, logoKeywords)
    );

    // Check alt text
    const hasLogoAlt =
      structural.altText &&
      classContainsKeywords(structural.altText, logoKeywords);

    // Check image URL
    const hasLogoUrl =
      content.imageUrl &&
      (content.imageUrl.includes("logo") || content.imageUrl.includes("brand"));

    // Check position (top of page)
    const isNearTop = layout.position.top < 100;

    // Check size (logos are typically small)
    const isSmall = layout.width < 200 && layout.height < 200;

    let confidence = 0.5;
    if (hasLogoClass) confidence += 0.2;
    if (hasLogoAlt) confidence += 0.1;
    if (hasLogoUrl) confidence += 0.1;
    if (isNearTop) confidence += 0.1;
    if (isSmall) confidence += 0.1;

    if (confidence >= 0.6) {
      return {
        type: "header_logo",
        confidence: Math.min(confidence, 0.95),
        source: "rule",
      };
    }

    return null;
  }

  /**
   * Detect hero section
   */
  private detectHero(features: ElementFeatures): ClassificationScore | null {
    const { structural, layout } = features;

    // Hero sections are typically large containers near the top
    const isLarge = layout.width > 600 && layout.height > 300;
    const isNearTop = layout.position.top < 200;
    const isWide = layout.width > window.innerWidth * 0.8;

    // Check semantic tags
    const isSection =
      structural.semanticTag && structural.tagName === "section";
    const hasHeroClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["hero", "banner", "jumbotron"])
    );

    if ((isLarge && isNearTop) || (hasHeroClass && isWide)) {
      return {
        type: "hero_section",
        confidence: 0.8,
        source: "rule",
      };
    }

    return null;
  }

  /**
   * Detect CTA button
   */
  private detectCTA(features: ElementFeatures): ClassificationScore | null {
    const { structural, content } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const ctaKeywords = [
      "buy",
      "purchase",
      "add to cart",
      "sign up",
      "signup",
      "register",
      "get started",
      "start",
      "shop now",
      "learn more",
      "download",
      "subscribe",
      "order",
    ];

    const text = normalizeText(content.innerText);
    const hasCTAText = ctaKeywords.some((keyword) => text.includes(keyword));

    const hasCTAClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["cta", "button", "btn", "action", "primary"])
    );

    let confidence = 0.5;
    if (hasCTAText) confidence += 0.3;
    if (hasCTAClass) confidence += 0.2;

    if (confidence >= 0.7) {
      return {
        type: "cta_button",
        confidence: Math.min(confidence, 0.95),
        source: "rule",
      };
    }

    return null;
  }

  /**
   * Detect navigation
   */
  private detectNavigation(
    features: ElementFeatures
  ): ClassificationScore | null {
    const { structural } = features;

    if (structural.tagName === "nav" || structural.ariaRole === "navigation") {
      return {
        type: "menu_link",
        confidence: 0.9,
        source: "rule",
      };
    }

    const hasNavClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["nav", "menu", "navigation"])
    );

    if (
      hasNavClass &&
      (structural.tagName === "a" || structural.tagName === "button")
    ) {
      return {
        type: "menu_link",
        confidence: 0.7,
        source: "rule",
      };
    }

    return null;
  }

  /**
   * Detect header
   */
  private detectHeader(features: ElementFeatures): ClassificationScore | null {
    const { structural, layout } = features;

    if (structural.tagName === "header") {
      return {
        type: "header",
        confidence: 0.95,
        source: "rule",
      };
    }

    const hasHeaderClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["header", "topbar", "navbar"])
    );

    const isNearTop = layout.position.top < 50;

    if (hasHeaderClass && isNearTop) {
      return {
        type: "header",
        confidence: 0.8,
        source: "rule",
      };
    }

    return null;
  }

  /**
   * Detect footer
   */
  private detectFooter(features: ElementFeatures): ClassificationScore | null {
    const { structural, layout } = features;

    if (structural.tagName === "footer") {
      return {
        type: "footer",
        confidence: 0.95,
        source: "rule",
      };
    }

    const hasFooterClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["footer", "bottom"])
    );

    const viewportHeight = window.innerHeight;
    const isNearBottom = layout.position.top > viewportHeight * 0.7;

    if (hasFooterClass && isNearBottom) {
      return {
        type: "footer",
        confidence: 0.8,
        source: "rule",
      };
    }

    return null;
  }

  /**
   * Detect product tile
   */
  private detectProductTile(
    features: ElementFeatures
  ): ClassificationScore | null {
    const { structural, content } = features;

    // Check for product-like structure
    const hasImage = content.imageUrl !== null;
    const hasPrice = /\$[\d,]+/.test(content.innerText);
    const hasProductClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["product", "item", "card", "tile"])
    );

    let confidence = 0.4;
    if (hasImage) confidence += 0.2;
    if (hasPrice) confidence += 0.2;
    if (hasProductClass) confidence += 0.2;

    if (confidence >= 0.7) {
      return {
        type: "product_tile",
        confidence: Math.min(confidence, 0.9),
        source: "rule",
      };
    }

    return null;
  }
}
