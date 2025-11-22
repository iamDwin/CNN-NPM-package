/**
 * FAQ Detector - Detect FAQ sections and questions
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords } from "../core/utils.js";

export class FAQDetector {
  /**
   * Detect FAQ section
   */
  detectFAQSection(features: ElementFeatures): IdentifiedElement | null {
    const { structural } = features;

    // Check for FAQ-related classes
    const faqKeywords = ["faq", "frequently", "questions", "accordion"];
    const hasFAQClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, faqKeywords)
    );

    // Check for FAQ in heading
    const headings = features.element.querySelectorAll("h1, h2, h3, h4, h5, h6");
    const hasFAQHeading = Array.from(headings).some((heading) => {
      const text = heading.textContent?.toLowerCase() || "";
      return faqKeywords.some((keyword) => text.includes(keyword));
    });

    if (hasFAQClass || hasFAQHeading) {
      return {
        element: features.element,
        type: "faq_section",
        confidence: 0.85,
        selector: features.selector,
        classificationName: "faq_section",
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect FAQ question
   */
  detectFAQQuestion(features: ElementFeatures, faqSection?: HTMLElement): IdentifiedElement | null {
    const { structural, content } = features;

    // Check if we're in an FAQ section
    const inFAQSection = faqSection
      ? faqSection.contains(features.element)
      : this.isInFAQSection(features.element);

    if (!inFAQSection) {
      return null;
    }

    // FAQ questions are typically in buttons, clickable divs, or headings within accordions
    const isClickable =
      structural.tagName === "button" ||
      structural.tagName === "a" ||
      features.element.getAttribute("role") === "button" ||
      features.element.style.cursor === "pointer";

    const hasQuestionMark = content.innerText.includes("?");
    const isShortText = content.innerText.length < 200;

    // Check for accordion/question patterns
    const questionKeywords = ["question", "q:", "q.", "faq"];
    const hasQuestionClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, questionKeywords)
    );

    if ((isClickable && (hasQuestionMark || hasQuestionClass)) || (hasQuestionMark && isShortText)) {
      return {
        element: features.element,
        type: "faq_question",
        confidence: 0.8,
        selector: features.selector,
        classificationName: this.generateQuestionName(features, faqSection),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Check if element is in FAQ section
   */
  private isInFAQSection(element: HTMLElement): boolean {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const faqKeywords = ["faq", "frequently", "questions"];
      if (faqKeywords.some((keyword) => classes.includes(keyword))) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  /**
   * Generate FAQ question name
   */
  private generateQuestionName(
    features: ElementFeatures,
    faqSection?: HTMLElement
  ): string {
    const section = faqSection || this.findFAQSection(features.element);
    if (!section) return "faq_question_1";

    const questions = section.querySelectorAll(
      "button, [role='button'], h1, h2, h3, h4, h5, h6, [class*='question']"
    );
    const index = Array.from(questions).indexOf(features.element) + 1;
    return `faq_question_${index}`;
  }

  /**
   * Find FAQ section parent
   */
  private findFAQSection(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const faqKeywords = ["faq", "frequently", "questions"];
      if (faqKeywords.some((keyword) => classes.includes(keyword))) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }
}

