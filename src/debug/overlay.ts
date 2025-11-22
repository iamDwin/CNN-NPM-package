/**
 * Debug Overlay - Visual debug overlay mode
 */

import { IdentifiedElement } from '../types/IdentifiedElement.js';

export class DebugOverlay {
  private enabled: boolean = false;
  private overlay: HTMLDivElement | null = null;
  private elements: Map<HTMLElement, HTMLDivElement> = new Map();

  /**
   * Enable debug overlay
   */
  enable(): void {
    if (this.enabled) return;

    this.enabled = true;
    this.createOverlay();
  }

  /**
   * Disable debug overlay
   */
  disable(): void {
    if (!this.enabled) return;

    this.enabled = false;
    this.removeOverlay();
  }

  /**
   * Update overlay with identified elements
   */
  update(identified: IdentifiedElement[]): void {
    if (!this.enabled) return;

    this.clear();
    
    identified.forEach(element => {
      this.highlightElement(element);
    });
  }

  /**
   * Create overlay container
   */
  private createOverlay(): void {
    this.overlay = document.createElement('div');
    this.overlay.id = 'dom-classifier-overlay';
    this.overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 999999;
    `;
    document.body.appendChild(this.overlay);
  }

  /**
   * Highlight an element
   */
  private highlightElement(identified: IdentifiedElement): void {
    if (!this.overlay) return;

    const { element, type, confidence, classificationName } = identified;
    const rect = element.getBoundingClientRect();

    const highlight = document.createElement('div');
    highlight.style.cssText = `
      position: absolute;
      top: ${rect.top + window.scrollY}px;
      left: ${rect.left + window.scrollX}px;
      width: ${rect.width}px;
      height: ${rect.height}px;
      border: 2px solid ${this.getColorForType(type)};
      background: ${this.getColorForType(type)}20;
      pointer-events: none;
      box-sizing: border-box;
    `;

    const label = document.createElement('div');
    label.style.cssText = `
      position: absolute;
      top: -20px;
      left: 0;
      background: ${this.getColorForType(type)};
      color: white;
      padding: 2px 6px;
      font-size: 11px;
      font-family: monospace;
      white-space: nowrap;
      pointer-events: none;
    `;
    label.textContent = `${classificationName} (${(confidence * 100).toFixed(0)}%)`;

    highlight.appendChild(label);
    this.overlay.appendChild(highlight);
    this.elements.set(element, highlight);
  }

  /**
   * Get color for element type
   */
  private getColorForType(type: string): string {
    const colorMap: Record<string, string> = {
      'header': '#3b82f6',
      'footer': '#8b5cf6',
      'hero_section': '#10b981',
      'cta_button': '#ef4444',
      'product_tile': '#f59e0b',
      'menu_link': '#06b6d4',
      'icon': '#6366f1',
    };

    return colorMap[type] || '#6b7280';
  }

  /**
   * Clear all highlights
   */
  private clear(): void {
    if (this.overlay) {
      this.overlay.innerHTML = '';
    }
    this.elements.clear();
  }

  /**
   * Remove overlay
   */
  private removeOverlay(): void {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
    this.elements.clear();
  }
}

