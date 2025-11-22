/**
 * Layout Analyzer - Analyze visual/layout features and spatial relationships
 */

import { ElementFeatures } from "../types/ElementFeatures.js";

export interface SpatialRelationship {
  element: HTMLElement;
  relationship: "above" | "below" | "left" | "right" | "inside" | "contains";
  distance: number;
}

export interface PatternGroup {
  elements: HTMLElement[];
  pattern: "grid" | "list" | "carousel" | "tiles";
  similarity: number;
}

export class LayoutAnalyzer {
  /**
   * Analyze spatial relationships between elements
   */
  analyzeSpatialRelationships(
    element: HTMLElement,
    otherElements: HTMLElement[]
  ): SpatialRelationship[] {
    const relationships: SpatialRelationship[] = [];
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    otherElements.forEach((other) => {
      if (other === element) return;

      const otherRect = other.getBoundingClientRect();
      const otherCenterX = otherRect.left + otherRect.width / 2;
      const otherCenterY = otherRect.top + otherRect.height / 2;

      // Check if one contains the other
      if (this.isInside(rect, otherRect)) {
        relationships.push({
          element: other,
          relationship: "contains",
          distance: 0,
        });
        return;
      }

      if (this.isInside(otherRect, rect)) {
        relationships.push({
          element: other,
          relationship: "inside",
          distance: 0,
        });
        return;
      }

      // Calculate directional relationships
      const deltaX = otherCenterX - centerX;
      const deltaY = otherCenterY - centerY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      let relationship: SpatialRelationship["relationship"];
      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        relationship = deltaY < 0 ? "above" : "below";
      } else {
        relationship = deltaX < 0 ? "left" : "right";
      }

      relationships.push({
        element: other,
        relationship,
        distance,
      });
    });

    return relationships.sort((a, b) => a.distance - b.distance);
  }

  /**
   * Detect repeating patterns (product tiles, navigation items, etc.)
   */
  detectPatterns(elements: HTMLElement[]): PatternGroup[] {
    const groups: PatternGroup[] = [];
    const processed = new Set<HTMLElement>();

    elements.forEach((element) => {
      if (processed.has(element)) return;

      const similar = this.findSimilarElements(element, elements);
      if (similar.length > 1) {
        const pattern = this.identifyPattern(similar);
        groups.push({
          elements: similar,
          pattern,
          similarity: this.calculateSimilarity(similar),
        });
        similar.forEach((el) => processed.add(el));
      }
    });

    return groups;
  }

  /**
   * Find elements with similar DOM structure
   */
  private findSimilarElements(
    element: HTMLElement,
    allElements: HTMLElement[]
  ): HTMLElement[] {
    const similar: HTMLElement[] = [element];
    const elementSignature = this.getElementSignature(element);

    allElements.forEach((other) => {
      if (other === element) return;
      const otherSignature = this.getElementSignature(other);
      if (this.signaturesMatch(elementSignature, otherSignature)) {
        similar.push(other);
      }
    });

    return similar;
  }

  /**
   * Get DOM signature for an element (simplified structure)
   */
  private getElementSignature(element: HTMLElement): string {
    const parts: string[] = [element.tagName.toLowerCase()];

    if (element.className) {
      const classes = element.className.split(/\s+/).slice(0, 3).sort();
      parts.push(...classes);
    }

    const childCount = element.children.length;
    parts.push(`children:${childCount}`);

    return parts.join("|");
  }

  /**
   * Check if two signatures match
   */
  private signaturesMatch(sig1: string, sig2: string): boolean {
    return sig1 === sig2;
  }

  /**
   * Identify pattern type from element group
   */
  private identifyPattern(elements: HTMLElement[]): PatternGroup["pattern"] {
    if (elements.length < 2) return "list";

    const rects = elements.map((el) => el.getBoundingClientRect());

    // Check if arranged in a grid
    const rows = this.groupIntoRows(rects);
    if (rows.length > 1 && rows.every((row) => row.length === rows[0].length)) {
      return "grid";
    }

    // Check if arranged horizontally (carousel/slider)
    const horizontal = rects.every((rect, i) => {
      if (i === 0) return true;
      const prev = rects[i - 1];
      return Math.abs(rect.top - prev.top) < 10 && rect.left > prev.right;
    });

    if (horizontal && rects.length > 2) {
      return "carousel";
    }

    // Check if tiles (similar sized cards)
    const sizes = rects.map((r) => r.width * r.height);
    const avgSize = sizes.reduce((a, b) => a + b, 0) / sizes.length;
    const sizeVariance =
      sizes.reduce((sum, size) => {
        return sum + Math.pow(size - avgSize, 2);
      }, 0) / sizes.length;

    if (sizeVariance / avgSize < 0.2) {
      return "tiles";
    }

    return "list";
  }

  /**
   * Group rects into rows
   */
  private groupIntoRows(rects: DOMRect[]): DOMRect[][] {
    const rows: DOMRect[][] = [];
    const processed = new Set<DOMRect>();

    rects.forEach((rect) => {
      if (processed.has(rect)) return;

      const row = [rect];
      processed.add(rect);

      rects.forEach((otherRect) => {
        if (processed.has(otherRect)) return;
        if (Math.abs(otherRect.top - rect.top) < 10) {
          row.push(otherRect);
          processed.add(otherRect);
        }
      });

      row.sort((a, b) => a.left - b.left);
      rows.push(row);
    });

    return rows;
  }

  /**
   * Calculate similarity score for a group
   */
  private calculateSimilarity(elements: HTMLElement[]): number {
    if (elements.length < 2) return 1;

    const signatures = elements.map((el) => this.getElementSignature(el));
    const unique = new Set(signatures);
    return unique.size / signatures.length;
  }

  /**
   * Check if rect1 is inside rect2
   */
  private isInside(rect1: DOMRect, rect2: DOMRect): boolean {
    return (
      rect1.top >= rect2.top &&
      rect1.left >= rect2.left &&
      rect1.bottom <= rect2.bottom &&
      rect1.right <= rect2.right
    );
  }

  /**
   * Detect largest container blocks (sections)
   */
  detectSections(elements: HTMLElement[]): HTMLElement[] {
    const sections: HTMLElement[] = [];
    const processed = new Set<HTMLElement>();

    // Sort by area (largest first)
    const sorted = [...elements].sort((a, b) => {
      const areaA =
        a.getBoundingClientRect().width * a.getBoundingClientRect().height;
      const areaB =
        b.getBoundingClientRect().width * b.getBoundingClientRect().height;
      return areaB - areaA;
    });

    sorted.forEach((element) => {
      if (processed.has(element)) return;

      const rect = element.getBoundingClientRect();
      const area = rect.width * rect.height;

      // Only consider large containers
      if (area < 10000) return; // Minimum 100x100px

      // Check if this element contains many other elements
      const contained = elements.filter((other) => {
        if (other === element || processed.has(other)) return false;
        const otherRect = other.getBoundingClientRect();
        return this.isInside(otherRect, rect);
      });

      if (contained.length >= 3) {
        sections.push(element);
        contained.forEach((el) => processed.add(el));
        processed.add(element);
      }
    });

    return sections;
  }
}
