/**
 * Hero Detector - Detect hero sections and hero elements
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { RuleBasedClassifier } from "../classifiers/ruleBasedClassifier.js";

export class HeroDetector {
  private classifier: RuleBasedClassifier;

  constructor() {
    this.classifier = new RuleBasedClassifier();
  }

  /**
   * Detect hero section
   */
  detectHeroSection(features: ElementFeatures): IdentifiedElement | null {
    const score = this.classifier.classify(features);

    if (score && score.type === "hero_section") {
      return {
        element: features.element,
        type: "hero_section",
        confidence: score.confidence,
        selector: features.selector,
        classificationName: "hero_section",
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect hero elements (headlines, images, buttons, videos)
   */
  detectHeroElements(
    features: ElementFeatures,
    heroSection: HTMLElement
  ): IdentifiedElement | null {
    // Check if element is inside hero section
    if (!heroSection.contains(features.element)) {
      return null;
    }

    const { structural, content } = features;

    // Detect headline
    if (["h1", "h2", "h3"].includes(structural.tagName)) {
      return {
        element: features.element,
        type: "hero_headline",
        confidence: 0.8,
        selector: features.selector,
        classificationName: this.generateHeadlineName(features),
        attributes: {},
      };
    }

    // Detect hero image
    if (structural.tagName === "img" || content.imageUrl) {
      return {
        element: features.element,
        type: "hero_image",
        confidence: 0.8,
        selector: features.selector,
        classificationName: this.generateImageName(features),
        attributes: {},
      };
    }

    // Detect hero video
    if (structural.tagName === "video") {
      return {
        element: features.element,
        type: "hero_video",
        confidence: 0.8,
        selector: features.selector,
        classificationName: this.generateVideoName(features),
        attributes: {},
      };
    }

    // Detect hero button
    if (structural.tagName === "button" || structural.tagName === "a") {
      const score = this.classifier.classify(features);
      if (score && score.type === "cta_button") {
        return {
          element: features.element,
          type: "hero_button",
          confidence: score.confidence,
          selector: features.selector,
          classificationName: this.generateButtonName(features),
          attributes: {},
        };
      }
    }

    return null;
  }

  private generateHeadlineName(features: ElementFeatures): string {
    // Count headlines in hero section
    const heroSection = this.findHeroSection(features.element);
    if (!heroSection) return "headline_1";

    const headlines = heroSection.querySelectorAll("h1, h2, h3");
    const index = Array.from(headlines).indexOf(features.element) + 1;
    return `headline_${index}`;
  }

  private generateImageName(features: ElementFeatures): string {
    const heroSection = this.findHeroSection(features.element);
    if (!heroSection) return "hero_image_1";

    const images = Array.from(heroSection.querySelectorAll("img"));
    const index =
      images.findIndex(
        (img) => img === features.element || img.contains(features.element)
      ) + 1;
    return index === 0
      ? "hero_image_1"
      : index === 1
      ? "hero_image"
      : `hero_image_${index}`;
  }

  private generateVideoName(features: ElementFeatures): string {
    const heroSection = this.findHeroSection(features.element);
    if (!heroSection) return "hero_video_1";

    const videos = Array.from(heroSection.querySelectorAll("video"));
    const index =
      videos.findIndex(
        (video) =>
          video === features.element || video.contains(features.element)
      ) + 1;
    return index === 0 ? "hero_video_1" : `hero_video_${index}`;
  }

  private generateButtonName(features: ElementFeatures): string {
    const heroSection = this.findHeroSection(features.element);
    if (!heroSection) return "hero_button_1";

    const buttons = heroSection.querySelectorAll("button, a.button, a.btn");
    const index = Array.from(buttons).indexOf(features.element) + 1;
    return `hero_button_${index}`;
  }

  private findHeroSection(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current) {
      const tag = current.tagName.toLowerCase();
      const classes = current.className.toLowerCase();

      if (tag === "section" && classes.includes("hero")) {
        return current;
      }

      current = current.parentElement;
    }
    return null;
  }
}
