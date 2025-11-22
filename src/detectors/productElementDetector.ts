/**
 * Product Element Detector - Detect product sub-elements within product tiles/pages
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords, normalizeText } from "../core/utils.js";

export class ProductElementDetector {
  /**
   * Detect product image within a product tile
   */
  detectProductImage(features: ElementFeatures, productTile?: HTMLElement): IdentifiedElement | null {
    const { structural, content } = features;

    if (structural.tagName !== "img") {
      return null;
    }

    const inProductTile = productTile
      ? productTile.contains(features.element)
      : this.isInProductTile(features.element);

    if (inProductTile) {
      const productName = this.extractProductName(productTile || this.findProductTile(features.element));
      
      return {
        element: features.element,
        type: "product_image",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateProductImageName(features, productTile, productName),
        attributes: {},
        metadata: {
          productName,
        },
      };
    }

    return null;
  }

  /**
   * Detect product name within a product tile
   */
  detectProductName(features: ElementFeatures, productTile?: HTMLElement): IdentifiedElement | null {
    const { structural } = features;

    const titleTags = ["h1", "h2", "h3", "h4", "h5", "h6"];
    const isTitle = titleTags.includes(structural.tagName);

    const hasProductNameClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["product-name", "product-title", "title", "name"])
    );

    const inProductTile = productTile
      ? productTile.contains(features.element)
      : this.isInProductTile(features.element);

    if ((isTitle || hasProductNameClass) && inProductTile) {
      const productName = normalizeText(features.content.innerText);
      const tile = productTile || this.findProductTile(features.element);
      
      return {
        element: features.element,
        type: "product_name",
        confidence: 0.9,
        selector: features.selector,
        classificationName: productName
          ? `${this.cleanName(productName)}_product_name`
          : "product_name",
        attributes: {},
        metadata: {
          productName: productName || undefined,
        },
      };
    }

    return null;
  }

  /**
   * Detect product price within a product tile
   */
  detectProductPrice(features: ElementFeatures, productTile?: HTMLElement): IdentifiedElement | null {
    const { structural, content } = features;

    const inProductTile = productTile
      ? productTile.contains(features.element)
      : this.isInProductTile(features.element);

    if (!inProductTile) {
      return null;
    }

    // Check for price pattern
    const pricePattern = /\$[\d,]+\.?\d*|£[\d,]+\.?\d*|€[\d,]+\.?\d*|[\d,]+\.?\d*\s*(USD|EUR|GBP)/i;
    const hasPrice = pricePattern.test(content.innerText);

    const hasPriceClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, ["price", "cost", "amount", "dollar"])
    );

    if (hasPrice || hasPriceClass) {
      const productName = this.extractProductName(productTile || this.findProductTile(features.element));
      const priceText = content.innerText.trim();

      return {
        element: features.element,
        type: "product_price",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateProductPriceName(features, productTile, productName),
        attributes: {},
        metadata: {
          productName,
        },
      };
    }

    return null;
  }

  /**
   * Detect product button within a product tile
   */
  detectProductButton(features: ElementFeatures, productTile?: HTMLElement): IdentifiedElement | null {
    const { structural } = features;

    if (structural.tagName !== "button" && structural.tagName !== "a") {
      return null;
    }

    const inProductTile = productTile
      ? productTile.contains(features.element)
      : this.isInProductTile(features.element);

    if (inProductTile) {
      const productName = this.extractProductName(productTile || this.findProductTile(features.element));
      const buttonLabel = normalizeText(features.content.innerText);

      return {
        element: features.element,
        type: "product_button",
        confidence: 0.85,
        selector: features.selector,
        classificationName: this.generateProductButtonName(features, productTile, productName),
        attributes: {},
        metadata: {
          productName,
          buttonLabel: buttonLabel || undefined,
        },
      };
    }

    return null;
  }

  /**
   * Check if element is in a product tile
   */
  private isInProductTile(element: HTMLElement): boolean {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const productKeywords = ["product", "item", "card", "tile"];
      if (productKeywords.some((keyword) => classes.includes(keyword))) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  /**
   * Find product tile parent
   */
  private findProductTile(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const productKeywords = ["product", "item", "card", "tile"];
      if (productKeywords.some((keyword) => classes.includes(keyword))) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }

  /**
   * Extract product name from tile
   */
  private extractProductName(productTile: HTMLElement | null): string | undefined {
    if (!productTile) return undefined;

    const nameSelectors = [
      ".product-title",
      ".product-name",
      "[data-product-name]",
      "h2",
      "h3",
      ".title",
    ];

    for (const selector of nameSelectors) {
      const element = productTile.querySelector(selector);
      if (element) {
        const text = element.textContent?.trim();
        if (text && text.length > 0 && text.length < 100) {
          return text;
        }
      }
    }

    return undefined;
  }

  /**
   * Generate product image name
   */
  private generateProductImageName(
    features: ElementFeatures,
    productTile: HTMLElement | undefined,
    productName?: string
  ): string {
    if (productName) {
      const cleanName = this.cleanName(productName);
      const tile = productTile || this.findProductTile(features.element);
      if (tile) {
        const images = Array.from(tile.querySelectorAll("img"));
        const index = images.indexOf(features.element as HTMLImageElement) + 1;
        return index === 1
          ? `${cleanName}_product_image`
          : `${cleanName}_product_image_${index}`;
      }
      return `${cleanName}_product_image`;
    }

    const tile = productTile || this.findProductTile(features.element);
    if (tile) {
      const images = Array.from(tile.querySelectorAll("img"));
      const index = images.indexOf(features.element as HTMLImageElement) + 1;
      return `product_image_${index}`;
    }

    return "product_image_1";
  }

  /**
   * Generate product price name
   */
  private generateProductPriceName(
    features: ElementFeatures,
    productTile: HTMLElement | undefined,
    productName?: string
  ): string {
    if (productName) {
      const cleanName = this.cleanName(productName);
      const tile = productTile || this.findProductTile(features.element);
      if (tile) {
        const prices = Array.from(tile.querySelectorAll("[class*='price'], [class*='cost']"));
        const index = prices.indexOf(features.element) + 1;
        return index === 1
          ? `${cleanName}_product_price`
          : `${cleanName}_product_price_${index}`;
      }
      return `${cleanName}_product_price`;
    }

    return "product_price_1";
  }

  /**
   * Generate product button name
   */
  private generateProductButtonName(
    features: ElementFeatures,
    productTile: HTMLElement | undefined,
    productName?: string
  ): string {
    if (productName) {
      const cleanName = this.cleanName(productName);
      return `${cleanName}_product_button`;
    }

    return "product_button";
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

