/**
 * ID Generator - Generate unique identifiers for elements
 */

import { hashString } from "./utils.js";

export class IDGenerator {
  private prefix: string;
  private counter: number;
  private storage: Storage;
  private storageKey: string;
  private idMap: Map<HTMLElement, string>;

  constructor(prefix: string = "hm", useStorage: boolean = true) {
    this.prefix = prefix;
    this.counter = 0;
    this.storage =
      useStorage && typeof window !== "undefined"
        ? window.localStorage
        : (null as any);
    this.storageKey = `${prefix}_id_counter`;
    this.idMap = new Map();

    this.loadCounter();
  }

  /**
   * Generate or retrieve ID for an element
   */
  getId(element: HTMLElement): string {
    // Check if already generated
    if (this.idMap.has(element)) {
      return this.idMap.get(element)!;
    }

    // Try to get from data attribute
    const existingId = element.getAttribute("data-hm-id");
    if (existingId) {
      this.idMap.set(element, existingId);
      return existingId;
    }

    // Generate new ID
    const id = this.generateId(element);
    this.idMap.set(element, id);
    element.setAttribute("data-hm-id", id);

    return id;
  }

  /**
   * Generate ID for an element
   */
  private generateId(element: HTMLElement): string {
    // Try deterministic hash first
    const hash = this.generateHash(element);
    if (hash) {
      return `${this.prefix}_${hash}`;
    }

    // Fallback to sequential
    this.counter++;
    this.saveCounter();
    return `${this.prefix}_${this.counter.toString(36)}`;
  }

  /**
   * Generate deterministic hash from element
   */
  private generateHash(element: HTMLElement): string | null {
    try {
      // Use selector + position as hash input
      const selector = this.getStableSelector(element);
      const rect = element.getBoundingClientRect();
      const position = `${Math.round(rect.top)}_${Math.round(rect.left)}`;
      const hashInput = `${selector}_${position}`;

      return hashString(hashInput).substring(0, 8);
    } catch {
      return null;
    }
  }

  /**
   * Get stable selector for element
   */
  private getStableSelector(element: HTMLElement): string {
    const parts: string[] = [];

    // Use ID if available
    if (element.id) {
      return `#${element.id}`;
    }

    // Use tag name
    parts.push(element.tagName.toLowerCase());

    // Use first class if available
    if (element.className) {
      const firstClass = element.className.split(/\s+/)[0];
      if (firstClass) {
        parts.push(`.${firstClass}`);
      }
    }

    // Use parent context
    const parent = element.parentElement;
    if (parent && parent.id) {
      parts.unshift(`#${parent.id}`);
    }

    return parts.join("");
  }

  /**
   * Load counter from storage
   */
  private loadCounter(): void {
    if (!this.storage) return;

    try {
      const stored = this.storage.getItem(this.storageKey);
      if (stored) {
        this.counter = parseInt(stored, 10) || 0;
      }
    } catch {
      // Storage not available
    }
  }

  /**
   * Save counter to storage
   */
  private saveCounter(): void {
    if (!this.storage) return;

    try {
      this.storage.setItem(this.storageKey, this.counter.toString());
    } catch {
      // Storage not available
    }
  }

  /**
   * Reset generator
   */
  reset(): void {
    this.counter = 0;
    this.idMap.clear();
    if (this.storage) {
      this.storage.removeItem(this.storageKey);
    }
  }
}
