/**
 * Pattern Recognizer - Group elements with similar DOM signatures and detect patterns
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { LayoutAnalyzer, PatternGroup } from "./layoutAnalyzer.js";

export interface DOMSignature {
  tagName: string;
  classes: string[];
  childStructure: string;
  depth: number;
}

export class PatternRecognizer {
  private layoutAnalyzer: LayoutAnalyzer;

  constructor() {
    this.layoutAnalyzer = new LayoutAnalyzer();
  }

  /**
   * Group elements with similar DOM signatures
   */
  groupBySignature(elements: HTMLElement[]): Map<string, HTMLElement[]> {
    const groups = new Map<string, HTMLElement[]>();

    elements.forEach((element) => {
      const signature = this.getDOMSignature(element);
      const key = this.signatureToKey(signature);

      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(element);
    });

    return groups;
  }

  /**
   * Detect repeating card patterns (product tiles, etc.)
   */
  detectRepeatingPatterns(elements: HTMLElement[]): PatternGroup[] {
    return this.layoutAnalyzer.detectPatterns(elements);
  }

  /**
   * Detect sections by largest container blocks
   */
  detectSections(elements: HTMLElement[]): HTMLElement[] {
    return this.layoutAnalyzer.detectSections(elements);
  }

  /**
   * Identify repeating product tiles
   */
  identifyProductTiles(elements: HTMLElement[]): HTMLElement[] {
    const patterns = this.detectRepeatingPatterns(elements);
    const productTiles: HTMLElement[] = [];

    patterns.forEach((group) => {
      if (group.pattern === "tiles" || group.pattern === "grid") {
        // Check if elements have product-like structure
        const hasProductStructure = group.elements.some((el) => {
          const hasImage = el.querySelector("img") !== null;
          const hasPrice = this.containsPrice(el);
          const hasTitle = this.containsTitle(el);
          return hasImage && (hasPrice || hasTitle);
        });

        if (hasProductStructure && group.similarity > 0.7) {
          productTiles.push(...group.elements);
        }
      }
    });

    return productTiles;
  }

  /**
   * Identify navigation links (grouped, horizontally aligned)
   */
  identifyNavigationLinks(elements: HTMLElement[]): HTMLElement[] {
    const navElements: HTMLElement[] = [];
    const linkElements = elements.filter(
      (el) =>
        el.tagName.toLowerCase() === "a" ||
        el.tagName.toLowerCase() === "button" ||
        el.getAttribute("role") === "link"
    );

    if (linkElements.length === 0) return navElements;

    // Group by parent container
    const parentGroups = new Map<HTMLElement, HTMLElement[]>();
    linkElements.forEach((link) => {
      const parent = link.parentElement;
      if (parent) {
        if (!parentGroups.has(parent)) {
          parentGroups.set(parent, []);
        }
        parentGroups.get(parent)!.push(link);
      }
    });

    // Find groups with multiple links (likely navigation)
    parentGroups.forEach((links, parent) => {
      if (links.length >= 3) {
        const rects = links.map((link) => link.getBoundingClientRect());
        const horizontal = this.areHorizontallyAligned(rects);

        if (horizontal) {
          navElements.push(...links);
        }
      }
    });

    return navElements;
  }

  /**
   * Identify footer links (appear in grid at bottom)
   */
  identifyFooterLinks(elements: HTMLElement[]): HTMLElement[] {
    const linkElements = elements.filter(
      (el) => el.tagName.toLowerCase() === "a"
    );

    if (linkElements.length === 0) return [];

    // Find links near bottom of page
    const viewportHeight = window.innerHeight;
    const footerLinks = linkElements.filter((link) => {
      const rect = link.getBoundingClientRect();
      return rect.top > viewportHeight * 0.7; // Bottom 30% of viewport
    });

    // Group into patterns
    const patterns = this.layoutAnalyzer.detectPatterns(footerLinks);
    const gridLinks: HTMLElement[] = [];

    patterns.forEach((group) => {
      if (group.pattern === "grid" || group.pattern === "list") {
        gridLinks.push(...group.elements);
      }
    });

    return gridLinks;
  }

  /**
   * Get DOM signature for an element
   */
  private getDOMSignature(element: HTMLElement): DOMSignature {
    const tagName = element.tagName.toLowerCase();
    const classes = element.className
      ? element.className
          .split(/\s+/)
          .filter((c) => c.length > 0)
          .slice(0, 5)
      : [];

    // Get simplified child structure
    const childStructure = this.getChildStructure(element);

    // Calculate depth
    let depth = 0;
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      depth++;
      current = current.parentElement;
    }

    return {
      tagName,
      classes,
      childStructure,
      depth,
    };
  }

  /**
   * Get simplified child structure
   */
  private getChildStructure(element: HTMLElement): string {
    const children = Array.from(element.children);
    if (children.length === 0) return "empty";

    const structure = children
      .slice(0, 5) // Limit to first 5 children
      .map((child) => child.tagName.toLowerCase())
      .join(",");

    return structure;
  }

  /**
   * Convert signature to key for grouping
   */
  private signatureToKey(signature: DOMSignature): string {
    const classKey = signature.classes.sort().join(".");
    return `${signature.tagName}|${classKey}|${signature.childStructure}`;
  }

  /**
   * Check if element contains price-like content
   */
  private containsPrice(element: HTMLElement): boolean {
    const text = element.innerText || element.textContent || "";
    const pricePattern =
      /\$[\d,]+\.?\d*|£[\d,]+\.?\d*|€[\d,]+\.?\d*|[\d,]+\.?\d*\s*(USD|EUR|GBP)/i;
    return pricePattern.test(text);
  }

  /**
   * Check if element contains title-like content
   */
  private containsTitle(element: HTMLElement): boolean {
    const titleTags = ["h1", "h2", "h3", "h4", "h5", "h6"];
    return (
      titleTags.some((tag) => element.querySelector(tag) !== null) ||
      titleTags.includes(element.tagName.toLowerCase())
    );
  }

  /**
   * Check if rects are horizontally aligned
   */
  private areHorizontallyAligned(rects: DOMRect[]): boolean {
    if (rects.length < 2) return false;

    const firstTop = rects[0].top;
    return rects.every((rect) => Math.abs(rect.top - firstTop) < 10);
  }
}
