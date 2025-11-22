/**
 * Confidence Scorer - Calculate and combine confidence scores
 */

import { ClassificationScore, ElementType } from "../types/IdentifiedElement.js";

export class ConfidenceScorer {
  private threshold: number;

  constructor(threshold: number = 0.7) {
    this.threshold = threshold;
  }

  /**
   * Combine scores from multiple classifiers
   */
  combineScores(scores: ClassificationScore[]): {
    type: ElementType;
    confidence: number;
    isUncertain: boolean;
  } {
    if (scores.length === 0) {
      return {
        type: "uncertain",
        confidence: 0,
        isUncertain: true,
      };
    }

    // Group by type
    const typeGroups = new Map<ElementType, ClassificationScore[]>();
    scores.forEach((score) => {
      if (!typeGroups.has(score.type)) {
        typeGroups.set(score.type, []);
      }
      typeGroups.get(score.type)!.push(score);
    });

    // Find best type (highest combined confidence)
    let bestType: ElementType = "uncertain";
    let bestConfidence = 0;

    typeGroups.forEach((groupScores, type) => {
      const combined = this.calculateCombinedConfidence(groupScores);
      if (combined > bestConfidence) {
        bestConfidence = combined;
        bestType = type;
      }
    });

    const isUncertain = bestConfidence < this.threshold;

    return {
      type: isUncertain ? "uncertain" : bestType,
      confidence: bestConfidence,
      isUncertain,
    };
  }

  /**
   * Calculate combined confidence from multiple scores
   */
  private calculateCombinedConfidence(scores: ClassificationScore[]): number {
    if (scores.length === 0) return 0;
    if (scores.length === 1) return scores[0].confidence;

    // Weighted average: rule-based gets higher weight, then ML, then vision
    const weights: Record<ClassificationScore["source"], number> = {
      rule: 0.5,
      ml: 0.3,
      vision: 0.2,
    };

    let weightedSum = 0;
    let totalWeight = 0;

    scores.forEach((score) => {
      const weight = weights[score.source] || 0.1;
      weightedSum += score.confidence * weight;
      totalWeight += weight;
    });

    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  /**
   * Check if confidence is above threshold
   */
  isConfident(confidence: number): boolean {
    return confidence >= this.threshold;
  }

  /**
   * Set confidence threshold
   */
  setThreshold(threshold: number): void {
    this.threshold = threshold;
  }
}
