/**
 * Main API - DOM Element Classifier
 */

import { Analyzer, AnalysisResult } from './pipeline/analyzer.js';
import { ExportFormatter } from './pipeline/exportFormatter.js';
import { DebugOverlay } from './debug/overlay.js';
import { ClassifierConfig, mergeConfig } from './config.js';
import { IdentifiedElement, ClassificationResult } from './types/IdentifiedElement.js';

export class DOMElementClassifier {
  private analyzer: Analyzer;
  private formatter: ExportFormatter;
  private overlay: DebugOverlay;
  private config: ClassifierConfig;

  constructor(config?: Partial<ClassifierConfig>) {
    this.config = mergeConfig(config);
    this.analyzer = new Analyzer(this.config);
    this.formatter = new ExportFormatter();
    this.overlay = new DebugOverlay();

    if (this.config.debug.overlay) {
      this.overlay.enable();
    }
  }

  /**
   * Classify entire DOM
   */
  async classifyDOM(options?: Partial<ClassifierConfig>): Promise<AnalysisResult> {
    const config = options ? mergeConfig({ ...this.config, ...options }) : this.config;
    
    if (config.debug.overlay) {
      this.overlay.enable();
    }

    const result = await this.analyzer.analyzeDOM();

    if (config.debug.overlay) {
      this.overlay.update(result.elements);
    }

    return result;
  }

  /**
   * Classify single element
   */
  async classifyElement(
    element: HTMLElement,
    options?: Partial<ClassifierConfig>
  ): Promise<IdentifiedElement | null> {
    const config = options ? mergeConfig({ ...this.config, ...options }) : this.config;
    return await this.analyzer.analyzeElement(element);
  }

  /**
   * Enable debug overlay
   */
  enableDebugOverlay(): void {
    this.overlay.enable();
  }

  /**
   * Disable debug overlay
   */
  disableDebugOverlay(): void {
    this.overlay.disable();
  }

  /**
   * Export results
   */
  export(results: AnalysisResult, options?: { includeUncertain?: boolean; format?: 'json' | 'csv' }): string {
    return this.formatter.format(results, options);
  }

  /**
   * Get summary statistics
   */
  getSummary(results: AnalysisResult): Record<string, any> {
    return this.formatter.getSummary(results);
  }
}

// Default export
export default DOMElementClassifier;

// Named exports
export { mergeConfig } from './config.js';
export type { ClassifierConfig } from './config.js';
export type { IdentifiedElement, ClassificationResult, ElementType } from './types/IdentifiedElement.js';
export type { AnalysisResult } from './pipeline/analyzer.js';

// Convenience function for quick usage
export async function classifyDOM(options?: Partial<ClassifierConfig>): Promise<AnalysisResult> {
  const classifier = new DOMElementClassifier(options);
  return await classifier.classifyDOM();
}

export async function classifyElement(
  element: HTMLElement,
  options?: Partial<ClassifierConfig>
): Promise<IdentifiedElement | null> {
  const classifier = new DOMElementClassifier(options);
  return await classifier.classifyElement(element, options);
}

