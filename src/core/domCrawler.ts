/**
 * DOM Crawler - Efficiently traverse DOM tree
 */

import { ClassifierConfig } from "../config.js";
import { matchesSelector, isElementVisible } from "./utils.js";

export interface CrawlOptions {
  root?: HTMLElement;
  filter?: (element: HTMLElement) => boolean;
  maxDepth?: number;
}

export class DOMCrawler {
  private config: ClassifierConfig;

  constructor(config: ClassifierConfig) {
    this.config = config;
  }

  /**
   * Crawl DOM and return all elements
   */
  crawl(options: CrawlOptions = {}): HTMLElement[] {
    const root = options.root || document.body;
    const elements: HTMLElement[] = [];
    const maxDepth = options.maxDepth || 100;

    this.traverse(root, elements, 0, maxDepth, options.filter);

    return elements;
  }

  /**
   * Traverse DOM tree recursively
   */
  private traverse(
    element: HTMLElement,
    collection: HTMLElement[],
    depth: number,
    maxDepth: number,
    filter?: (element: HTMLElement) => boolean
  ): void {
    if (depth > maxDepth) return;

    // Apply whitelist/blacklist filters
    if (
      this.config.blacklistSelectors &&
      this.config.blacklistSelectors.length > 0
    ) {
      if (matchesSelector(element, this.config.blacklistSelectors)) {
        return;
      }
    }

    if (
      this.config.whitelistSelectors &&
      this.config.whitelistSelectors.length > 0
    ) {
      if (!matchesSelector(element, this.config.whitelistSelectors)) {
        // Continue traversing children even if parent doesn't match
        this.traverseChildren(element, collection, depth + 1, maxDepth, filter);
        return;
      }
    }

    // Apply custom filter
    if (!filter || filter(element)) {
      // Only add visible elements
      if (isElementVisible(element)) {
        collection.push(element);
      }
    }

    // Traverse children
    this.traverseChildren(element, collection, depth + 1, maxDepth, filter);
  }

  /**
   * Traverse children of an element
   */
  private traverseChildren(
    element: HTMLElement,
    collection: HTMLElement[],
    depth: number,
    maxDepth: number,
    filter?: (element: HTMLElement) => boolean
  ): void {
    for (const child of Array.from(element.children)) {
      if (child instanceof HTMLElement) {
        this.traverse(child, collection, depth, maxDepth, filter);
      }
    }
  }

  /**
   * Get all elements matching a selector
   */
  querySelectorAll(selector: string, root?: HTMLElement): HTMLElement[] {
    const rootElement = root || document.body;
    try {
      return Array.from(rootElement.querySelectorAll<HTMLElement>(selector));
    } catch {
      return [];
    }
  }
}
