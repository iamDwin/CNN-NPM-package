/**
 * ML model types
 */

export interface ModelConfig {
  enabled: boolean;
  modelPath?: string;
  threshold?: number;
}

export interface EmbeddingModel {
  load(): Promise<void>;
  embed(text: string): Promise<number[]>;
  isLoaded(): boolean;
}

export interface ClassificationModel {
  load(): Promise<void>;
  predict(features: number[]): Promise<{ type: string; confidence: number }>;
  isLoaded(): boolean;
}

export interface VisionModel {
  load(): Promise<void>;
  classify(image: ImageData | HTMLImageElement): Promise<{ type: string; confidence: number }>;
  isLoaded(): boolean;
}

