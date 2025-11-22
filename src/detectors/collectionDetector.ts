/**
 * Collection Detector - Detect collection tiles and elements
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords, normalizeText } from "../core/utils.js";

export class CollectionDetector {
  /**
   * Detect collection tile
   */
  detectCollectionTile(features: ElementFeatures): IdentifiedElement | null {
    const { structural, content } = features;

    const hasCollectionClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["collection", "category", "group"])
    );

    const hasImage = content.imageUrl !== null;
    const hasTitle = this.hasTitle(features);

    if (hasCollectionClass && hasImage && hasTitle) {
      const collectionName = this.extractCollectionName(features.element);

      return {
        element: features.element,
        type: "collection_tile",
        confidence: 0.85,
        selector: features.selector,
        classificationName: this.generateCollectionTileName(features, collectionName),
        attributes: {},
        metadata: {
          collectionName,
        },
      };
    }

    return null;
  }

  /**
   * Detect collection image
   */
  detectCollectionImage(features: ElementFeatures, collectionTile?: HTMLElement): IdentifiedElement | null {
    const { structural } = features;

    if (structural.tagName !== "img") {
      return null;
    }

    const inCollectionTile = collectionTile
      ? collectionTile.contains(features.element)
      : this.isInCollectionTile(features.element);

    if (inCollectionTile) {
      const collectionName = this.extractCollectionName(collectionTile || this.findCollectionTile(features.element));

      return {
        element: features.element,
        type: "collection_image",
        confidence: 0.9,
        selector: features.selector,
        classificationName: collectionName
          ? `${this.cleanName(collectionName)}_image`
          : "collection_image",
        attributes: {},
        metadata: {
          collectionName,
        },
      };
    }

    return null;
  }

  /**
   * Detect collection name
   */
  detectCollectionName(features: ElementFeatures, collectionTile?: HTMLElement): IdentifiedElement | null {
    const { structural } = features;

    const titleTags = ["h1", "h2", "h3", "h4", "h5", "h6"];
    const isTitle = titleTags.includes(structural.tagName);

    const hasCollectionNameClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["collection-name", "collection-title", "title", "name"])
    );

    const inCollectionTile = collectionTile
      ? collectionTile.contains(features.element)
      : this.isInCollectionTile(features.element);

    if ((isTitle || hasCollectionNameClass) && inCollectionTile) {
      const collectionName = normalizeText(features.content.innerText);

      return {
        element: features.element,
        type: "collection_name",
        confidence: 0.9,
        selector: features.selector,
        classificationName: collectionName
          ? `${this.cleanName(collectionName)}_name`
          : "collection_name",
        attributes: {},
        metadata: {
          collectionName: collectionName || undefined,
        },
      };
    }

    return null;
  }

  /**
   * Detect collection button
   */
  detectCollectionButton(features: ElementFeatures, collectionTile?: HTMLElement): IdentifiedElement | null {
    const { structural } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const inCollectionTile = collectionTile
      ? collectionTile.contains(features.element)
      : this.isInCollectionTile(features.element);

    if (inCollectionTile) {
      const collectionName = this.extractCollectionName(collectionTile || this.findCollectionTile(features.element));

      return {
        element: features.element,
        type: "collection_button",
        confidence: 0.85,
        selector: features.selector,
        classificationName: collectionName
          ? `${this.cleanName(collectionName)}_button`
          : "collection_button",
        attributes: {},
        metadata: {
          collectionName,
        },
      };
    }

    return null;
  }

  /**
   * Check if element is in a collection tile
   */
  private isInCollectionTile(element: HTMLElement): boolean {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const collectionKeywords = ["collection", "category", "group"];
      if (collectionKeywords.some((keyword) => classes.includes(keyword))) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  /**
   * Find collection tile parent
   */
  private findCollectionTile(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const collectionKeywords = ["collection", "category", "group"];
      if (collectionKeywords.some((keyword) => classes.includes(keyword))) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }

  /**
   * Extract collection name
   */
  private extractCollectionName(element: HTMLElement | null): string | undefined {
    if (!element) return undefined;

    const nameSelectors = [
      ".collection-title",
      ".collection-name",
      "[data-collection-name]",
      "h2",
      "h3",
      ".title",
    ];

    for (const selector of nameSelectors) {
      const el = element.querySelector(selector);
      if (el) {
        const text = el.textContent?.trim();
        if (text && text.length > 0 && text.length < 100) {
          return text;
        }
      }
    }

    return undefined;
  }

  /**
   * Generate collection tile name
   */
  private generateCollectionTileName(
    features: ElementFeatures,
    collectionName?: string
  ): string {
    if (collectionName) {
      const cleanName = this.cleanName(collectionName);
      const allCollections = document.querySelectorAll('[class*="collection"]');
      const index = Array.from(allCollections).indexOf(features.element) + 1;
      return index === 1
        ? `${cleanName}_collection_tile`
        : `${cleanName}_collection_tile_${index}`;
    }

    const allCollections = document.querySelectorAll('[class*="collection"]');
    const index = Array.from(allCollections).indexOf(features.element) + 1;
    return `collection_tile_${index}`;
  }

  /**
   * Check if element has title
   */
  private hasTitle(features: ElementFeatures): boolean {
    const titleTags = ["h1", "h2", "h3", "h4", "h5", "h6"];
    return (
      titleTags.some((tag) => features.element.querySelector(tag) !== null) ||
      titleTags.includes(features.structural.tagName)
    );
  }

  /**
   * Clean name for use in classification
   */
  private cleanName(name: string): string {
    return name
      .replace(/[^a-z0-9\s]/gi, "")
      .replace(/\s+/g, "_")
      .toLowerCase()
      .substring(0, 30);
  }
}

