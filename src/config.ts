/**
 * Configuration types and defaults
 */

import { ModelConfig } from './types/ModelTypes.js';

export interface ClassifierConfig {
  // Attribute naming
  classAttribute: string;
  idAttribute: string;
  
  // Confidence threshold
  confidenceThreshold: number;
  
  // Visual classification settings
  visualClassification: {
    enabled: boolean;
    screenshotSelectors?: string[];
    screenshotElementTypes?: string[];
    confidenceThreshold?: number;
  };
  
  // ML model settings
  mlModel: ModelConfig;
  
  // Screenshot library selection
  screenshotLibrary: 'html2canvas' | 'offscreencanvas';
  
  // Selectors
  whitelistSelectors?: string[];
  blacklistSelectors?: string[];
  
  // Product/collection name extraction
  productNameSelectors?: string[];
  collectionNameSelectors?: string[];
  
  // Debug settings
  debug: {
    enabled: boolean;
    overlay: boolean;
    logging: boolean;
  };
}

export const defaultConfig: ClassifierConfig = {
  classAttribute: 'data-classification-name',
  idAttribute: 'data-hm-id',
  confidenceThreshold: 0.7,
  visualClassification: {
    enabled: false,
    screenshotSelectors: [],
    screenshotElementTypes: [],
    confidenceThreshold: 0.6,
  },
  mlModel: {
    enabled: false,
  },
  screenshotLibrary: 'html2canvas',
  productNameSelectors: [
    '.product-title',
    '[data-product-name]',
    'h2.product-name',
    '.product-name',
  ],
  collectionNameSelectors: [
    '.collection-title',
    '[data-collection-name]',
    'h2.collection-name',
  ],
  debug: {
    enabled: false,
    overlay: false,
    logging: false,
  },
};

export function mergeConfig(partial?: Partial<ClassifierConfig>): ClassifierConfig {
  return {
    ...defaultConfig,
    ...partial,
    visualClassification: {
      ...defaultConfig.visualClassification,
      ...partial?.visualClassification,
    },
    mlModel: {
      ...defaultConfig.mlModel,
      ...partial?.mlModel,
    },
    debug: {
      ...defaultConfig.debug,
      ...partial?.debug,
    },
  };
}

