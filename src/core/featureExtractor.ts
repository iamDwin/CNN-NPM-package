/**
 * Feature Extractor - Extract comprehensive feature signals from DOM elements
 */

import {
  ElementFeatures,
  StructuralFeatures,
  LayoutFeatures,
  ContentFeatures,
} from "../types/ElementFeatures.js";
import {
  generateSelector,
  extractTextTokens,
  classContainsKeywords,
} from "./utils.js";

export class FeatureExtractor {
  /**
   * Extract all features from an element
   */
  extract(element: HTMLElement): ElementFeatures {
    return {
      element,
      selector: generateSelector(element),
      structural: this.extractStructuralFeatures(element),
      layout: this.extractLayoutFeatures(element),
      content: this.extractContentFeatures(element),
    };
  }

  /**
   * Extract structural features
   */
  private extractStructuralFeatures(element: HTMLElement): StructuralFeatures {
    const tagName = element.tagName.toLowerCase();
    const ariaRole = element.getAttribute("role");
    const id = element.id || null;
    const classes = element.className
      ? element.className.split(/\s+/).filter((c) => c.length > 0)
      : [];

    // Extract data attributes
    const dataAttributes: Record<string, string> = {};
    Array.from(element.attributes).forEach((attr) => {
      if (attr.name.startsWith("data-")) {
        dataAttributes[attr.name] = attr.value;
      }
    });

    // Check for Schema.org metadata
    const schemaOrgType =
      element.getAttribute("itemtype") ||
      element.getAttribute("typeof") ||
      null;

    // Check for semantic HTML5 elements
    const semanticTags = [
      "header",
      "nav",
      "main",
      "section",
      "article",
      "aside",
      "footer",
      "figure",
      "figcaption",
      "time",
      "mark",
      "details",
      "summary",
    ];
    const semanticTag = semanticTags.includes(tagName);

    // Extract alt text for images
    const altText = (element as HTMLImageElement).alt || null;

    return {
      tagName,
      ariaRole,
      schemaOrgType,
      semanticTag,
      id,
      classes,
      dataAttributes,
      altText,
    };
  }

  /**
   * Extract layout features
   */
  private extractLayoutFeatures(element: HTMLElement): LayoutFeatures {
    const rect = element.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const aspectRatio = height > 0 ? width / height : 0;

    const style = window.getComputedStyle(element);
    const zIndex = parseInt(style.zIndex, 10) || 0;

    return {
      boundingBox: rect,
      width,
      height,
      aspectRatio,
      position: {
        top: rect.top,
        left: rect.left,
        right: rect.right,
        bottom: rect.bottom,
      },
      visibility: style.visibility !== "hidden" && style.display !== "none",
      zIndex,
      isVisible:
        rect.width > 0 &&
        rect.height > 0 &&
        rect.top < window.innerHeight &&
        rect.bottom > 0 &&
        rect.left < window.innerWidth &&
        rect.right > 0,
    };
  }

  /**
   * Extract content features
   */
  private extractContentFeatures(element: HTMLElement): ContentFeatures {
    const innerText = element.innerText || element.textContent || "";
    const textTokens = extractTextTokens(element);

    // Extract image URL
    let imageUrl: string | null = null;
    if (element.tagName.toLowerCase() === "img") {
      imageUrl = (element as HTMLImageElement).src || null;
    } else {
      const img = element.querySelector("img");
      if (img) {
        imageUrl = img.src || null;
      }
    }

    // Detect icon fonts
    const iconFontClasses = [
      "fa-",
      "fas ",
      "far ",
      "fal ",
      "fab ",
      "fad ",
      "icon-",
      "bi-",
      "heroicon",
      "material-icons",
      "glyphicon",
      "ion-",
      "zmdi-",
    ];

    const iconFonts: string[] = [];
    const classes = element.className.split(/\s+/);
    classes.forEach((className) => {
      iconFontClasses.forEach((iconPrefix) => {
        if (className.includes(iconPrefix)) {
          iconFonts.push(className);
        }
      });
    });

    const hasIconClasses = iconFonts.length > 0;

    return {
      innerText: innerText.trim(),
      textTokens,
      imageUrl,
      iconFonts,
      hasIconClasses,
    };
  }
}
