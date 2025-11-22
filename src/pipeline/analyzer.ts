/**
 * Main Analysis Pipeline Coordinator
 */

import { DOMCrawler } from '../core/domCrawler.js';
import { FeatureExtractor } from '../core/featureExtractor.js';
import { ElementIdentityEngine } from './elementIdentity.js';
import { Tagger } from './tagger.js';
import { IDGenerator } from '../core/idGenerator.js';
import { IdentifiedElement, ClassificationResult } from '../types/IdentifiedElement.js';
import { ClassifierConfig } from '../config.js';

export interface AnalysisResult {
  elements: IdentifiedElement[];
  results: ClassificationResult[];
  total: number;
  confident: number;
  uncertain: number;
}

export class Analyzer {
  private crawler: DOMCrawler;
  private featureExtractor: FeatureExtractor;
  private identityEngine: ElementIdentityEngine;
  private tagger: Tagger;
  private idGenerator: IDGenerator;
  private config: ClassifierConfig;

  constructor(config: ClassifierConfig) {
    this.config = config;
    this.crawler = new DOMCrawler(config);
    this.featureExtractor = new FeatureExtractor();
    this.identityEngine = new ElementIdentityEngine(config);
    this.tagger = new Tagger(config);
    this.idGenerator = new IDGenerator('hm', true);
  }

  /**
   * Analyze entire DOM
   */
  async analyzeDOM(root?: HTMLElement): Promise<AnalysisResult> {
    // Reset naming service
    this.identityEngine.reset();

    // Crawl DOM
    const elements = this.crawler.crawl({ root });

    // Extract features and identify
    const identified: IdentifiedElement[] = [];
    const results: ClassificationResult[] = [];

    for (const element of elements) {
      try {
        // Extract features
        const features = this.featureExtractor.extract(element);

        // Identify element
        const identifiedElement = await this.identityEngine.identify(features);

        if (identifiedElement) {
          // Generate ID
          this.idGenerator.getId(element);

          // Tag element
          this.tagger.tag(identifiedElement);

          identified.push(identifiedElement);

          // Add to results
          results.push({
            type: identifiedElement.type,
            confidence: identifiedElement.confidence,
            selector: identifiedElement.selector,
            attributes: identifiedElement.attributes,
            classificationName: identifiedElement.classificationName,
          });
        }
      } catch (error) {
        if (this.config.debug.logging) {
          console.error('Error analyzing element:', error);
        }
      }
    }

    const confident = identified.filter(
      el => el.confidence >= this.config.confidenceThreshold
    ).length;

    return {
      elements: identified,
      results,
      total: identified.length,
      confident,
      uncertain: identified.length - confident,
    };
  }

  /**
   * Analyze single element
   */
  async analyzeElement(element: HTMLElement): Promise<IdentifiedElement | null> {
    try {
      // Extract features
      const features = this.featureExtractor.extract(element);

      // Identify element
      const identified = await this.identityEngine.identify(features);

      if (identified) {
        // Generate ID
        this.idGenerator.getId(element);

        // Tag element
        this.tagger.tag(identified);
      }

      return identified;
    } catch (error) {
      if (this.config.debug.logging) {
        console.error('Error analyzing element:', error);
      }
      return null;
    }
  }
}

