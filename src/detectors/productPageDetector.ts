/**
 * Product Page Detector - Detect product page specific elements
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { classContainsKeywords, normalizeText } from "../core/utils.js";

export class ProductPageDetector {
  /**
   * Detect if we're on a product page
   */
  isProductPage(): boolean {
    const url = window.location.pathname.toLowerCase();
    const hasProductInUrl = url.includes("/product") || url.includes("/p/") || url.includes("/item");
    
    const bodyClasses = document.body.className.toLowerCase();
    const hasProductPageClass = bodyClasses.includes("product-page") || bodyClasses.includes("product-detail");

    return hasProductInUrl || hasProductPageClass;
  }

  /**
   * Detect product gallery
   */
  detectProductGallery(features: ElementFeatures): IdentifiedElement | null {
    if (!this.isProductPage()) {
      return null;
    }

    const { structural } = features;

    const galleryKeywords = ["gallery", "carousel", "slider", "images"];
    const hasGalleryClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, galleryKeywords)
    );

    const hasMultipleImages = features.element.querySelectorAll("img").length > 1;

    if (hasGalleryClass && hasMultipleImages) {
      return {
        element: features.element,
        type: "product_gallery",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateGalleryName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect product gallery image
   */
  detectProductGalleryImage(features: ElementFeatures, gallery?: HTMLElement): IdentifiedElement | null {
    if (!this.isProductPage()) {
      return null;
    }

    const { structural } = features;

    if (structural.tagName !== "img") {
      return null;
    }

    const inGallery = gallery
      ? gallery.contains(features.element)
      : this.isInGallery(features.element);

    if (inGallery) {
      const galleryElement = gallery || this.findGallery(features.element);
      return {
        element: features.element,
        type: "product_image",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateGalleryImageName(features, galleryElement || undefined),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect product swatch (color/size selector)
   */
  detectProductSwatch(features: ElementFeatures): IdentifiedElement | null {
    if (!this.isProductPage()) {
      return null;
    }

    const { structural } = features;

    const swatchKeywords = ["swatch", "color", "size", "variant", "option"];
    const hasSwatchClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, swatchKeywords)
    );

    const isClickable = structural.tagName === "button" || structural.tagName === "a" || features.element.getAttribute("role") === "button";
    const isSmall = features.layout.width < 100 && features.layout.height < 100;

    if (hasSwatchClass && isClickable && isSmall) {
      return {
        element: features.element,
        type: "product_swatch",
        confidence: 0.85,
        selector: features.selector,
        classificationName: this.generateSwatchName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect product quantity selector
   */
  detectProductQuantitySelector(features: ElementFeatures): IdentifiedElement | null {
    if (!this.isProductPage()) {
      return null;
    }

    const { structural } = features;

    const quantityKeywords = ["quantity", "qty", "amount", "number"];
    const hasQuantityClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, quantityKeywords)
    );

    const isInput = structural.tagName === "input" && (features.element as HTMLInputElement).type === "number";
    const hasQuantityLabel = features.element.querySelector('label, [class*="quantity"], [class*="qty"]') !== null;

    if ((hasQuantityClass || isInput) && (isInput || hasQuantityLabel)) {
      return {
        element: features.element,
        type: "product_quantity_selector",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateQuantitySelectorName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Detect product variant selector (dropdown/select)
   */
  detectProductVariantSelector(features: ElementFeatures): IdentifiedElement | null {
    if (!this.isProductPage()) {
      return null;
    }

    const { structural } = features;

    const variantKeywords = ["variant", "option", "select", "choice"];
    const hasVariantClass = structural.classes.some((cls) =>
      classContainsKeywords(cls, variantKeywords)
    );

    const isSelect = structural.tagName === "select";
    const hasVariantLabel = features.element.querySelector('label, [class*="variant"], [class*="option"]') !== null;

    if ((hasVariantClass || isSelect) && (isSelect || hasVariantLabel)) {
      return {
        element: features.element,
        type: "product_variant_selector",
        confidence: 0.9,
        selector: features.selector,
        classificationName: this.generateVariantSelectorName(features),
        attributes: {},
      };
    }

    return null;
  }

  /**
   * Check if element is in a gallery
   */
  private isInGallery(element: HTMLElement): boolean {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const galleryKeywords = ["gallery", "carousel", "slider"];
      if (galleryKeywords.some((keyword) => classes.includes(keyword))) {
        return true;
      }
      current = current.parentElement;
    }
    return false;
  }

  /**
   * Find gallery parent
   */
  private findGallery(element: HTMLElement): HTMLElement | null {
    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      const classes = current.className.toLowerCase();
      const galleryKeywords = ["gallery", "carousel", "slider"];
      if (galleryKeywords.some((keyword) => classes.includes(keyword))) {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }

  /**
   * Generate gallery name
   */
  private generateGalleryName(features: ElementFeatures): string {
    const galleries = document.querySelectorAll('[class*="gallery"], [class*="carousel"]');
    const index = Array.from(galleries).indexOf(features.element) + 1;
    return index === 1 ? "product_gallery" : `product_gallery_${index}`;
  }

  /**
   * Generate gallery image name
   */
  private generateGalleryImageName(features: ElementFeatures, gallery?: HTMLElement): string {
    const galleryElement = gallery || this.findGallery(features.element);
    if (!galleryElement) return "product_image_1";

    const images = Array.from(galleryElement.querySelectorAll("img"));
    const index = images.indexOf(features.element as HTMLImageElement) + 1;
    return `product_image_${index}`;
  }

  /**
   * Generate swatch name
   */
  private generateSwatchName(features: ElementFeatures): string {
    const swatches = document.querySelectorAll('[class*="swatch"], [class*="color"], [class*="variant"]');
    const index = Array.from(swatches).indexOf(features.element) + 1;
    return `product_swatch_${index}`;
  }

  /**
   * Generate quantity selector name
   */
  private generateQuantitySelectorName(features: ElementFeatures): string {
    const selectors = document.querySelectorAll('input[type="number"], [class*="quantity"]');
    const index = Array.from(selectors).indexOf(features.element) + 1;
    return index === 1
      ? "product_quantity_selector"
      : `product_quantity_selector_${index}`;
  }

  /**
   * Generate variant selector name
   */
  private generateVariantSelectorName(features: ElementFeatures): string {
    const selectors = document.querySelectorAll("select, [class*='variant'], [class*='option']");
    const index = Array.from(selectors).indexOf(features.element) + 1;
    return index === 1
      ? "product_variant_selector"
      : `product_variant_selector_${index}`;
  }
}

