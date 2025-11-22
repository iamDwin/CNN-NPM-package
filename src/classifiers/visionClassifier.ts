/**
 * Vision Classifier - Optional computer vision classification for icons/logos
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { ClassificationScore } from "../types/IdentifiedElement.js";
import { ModelConfig } from "../types/ModelTypes.js";

export class VisionClassifier {
  private config: ModelConfig;
  private modelLoaded: boolean = false;

  constructor(config: ModelConfig) {
    this.config = config;
  }

  /**
   * Classify element using computer vision
   */
  async classify(element: HTMLElement): Promise<ClassificationScore | null> {
    if (!this.config.enabled || !this.modelLoaded) {
      return null;
    }

    // TODO: Implement vision classification when model is available
    // This would:
    // 1. Take screenshot of element using html2canvas/OffscreenCanvas
    // 2. Preprocess image
    // 3. Load vision model if not loaded
    // 4. Run inference
    // 5. Return classification score

    return null;
  }

  /**
   * Take screenshot of element
   */
  private async captureElement(
    element: HTMLElement
  ): Promise<ImageData | null> {
    // TODO: Implement screenshot capture
    // Would use html2canvas or OffscreenCanvas API
    return null;
  }

  /**
   * Load vision model
   */
  async loadModel(): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    // TODO: Load ONNX vision model (MobileNet/ViT small)
    this.modelLoaded = true;
  }

  /**
   * Check if model is loaded
   */
  isLoaded(): boolean {
    return this.modelLoaded;
  }
}
