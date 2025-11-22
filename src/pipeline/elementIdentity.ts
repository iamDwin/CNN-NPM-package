/**
 * Element Identity Engine - Coordinate detection and naming
 */

import { ElementFeatures } from "../types/ElementFeatures.js";
import { IdentifiedElement } from "../types/IdentifiedElement.js";
import { ClassificationScore } from "../types/IdentifiedElement.js";
import { RuleBasedClassifier } from "../classifiers/ruleBasedClassifier.js";
import { MLClassifier } from "../classifiers/mlClassifier.js";
import { VisionClassifier } from "../classifiers/visionClassifier.js";
import { ConfidenceScorer } from "../classifiers/confidenceScorer.js";
import { LogoDetector } from "../detectors/logoDetector.js";
import { HeroDetector } from "../detectors/heroDetector.js";
import { CTADetector } from "../detectors/ctaDetector.js";
import { NavDetector } from "../detectors/navDetector.js";
import { IconDetector } from "../detectors/iconDetector.js";
import { ProductTileDetector } from "../detectors/productTileDetector.js";
import { AnnouncementBarDetector } from "../detectors/announcementBarDetector.js";
import { ContentSectionDetector } from "../detectors/contentSectionDetector.js";
import { FAQDetector } from "../detectors/faqDetector.js";
import { HeroSliderDetector } from "../detectors/heroSliderDetector.js";
import { SearchBarDetector } from "../detectors/searchBarDetector.js";
import { ProductElementDetector } from "../detectors/productElementDetector.js";
import { CollectionDetector } from "../detectors/collectionDetector.js";
import { ProductPageDetector } from "../detectors/productPageDetector.js";
import { ButtonDetector } from "../detectors/buttonDetector.js";
import { LinkDetector } from "../detectors/linkDetector.js";
import { SectionHeadlineDetector } from "../detectors/sectionHeadlineDetector.js";
import { ReviewStarDetector } from "../detectors/reviewStarDetector.js";
import { NamingService } from "./namingService.js";
import { ClassifierConfig } from "../config.js";

export class ElementIdentityEngine {
  private ruleClassifier: RuleBasedClassifier;
  private mlClassifier: MLClassifier;
  private visionClassifier: VisionClassifier;
  private confidenceScorer: ConfidenceScorer;
  
  // Detectors
  private logoDetector: LogoDetector;
  private heroDetector: HeroDetector;
  private heroSliderDetector: HeroSliderDetector;
  private announcementBarDetector: AnnouncementBarDetector;
  private contentSectionDetector: ContentSectionDetector;
  private faqDetector: FAQDetector;
  private searchBarDetector: SearchBarDetector;
  private ctaDetector: CTADetector;
  private navDetector: NavDetector;
  private iconDetector: IconDetector;
  private productTileDetector: ProductTileDetector;
  private productElementDetector: ProductElementDetector;
  private collectionDetector: CollectionDetector;
  private productPageDetector: ProductPageDetector;
  private buttonDetector: ButtonDetector;
  private linkDetector: LinkDetector;
  private sectionHeadlineDetector: SectionHeadlineDetector;
  private reviewStarDetector: ReviewStarDetector;
  
  private namingService: NamingService;
  private config: ClassifierConfig;

  // Cache for parent containers
  private productTileCache: Map<HTMLElement, HTMLElement | null> = new Map();
  private collectionTileCache: Map<HTMLElement, HTMLElement | null> = new Map();
  private faqSectionCache: Map<HTMLElement, HTMLElement | null> = new Map();
  private heroSectionCache: Map<HTMLElement, HTMLElement | null> = new Map();

  constructor(config: ClassifierConfig) {
    this.config = config;
    this.ruleClassifier = new RuleBasedClassifier();
    this.mlClassifier = new MLClassifier(config.mlModel);
    this.visionClassifier = new VisionClassifier(config.visualClassification);
    this.confidenceScorer = new ConfidenceScorer(config.confidenceThreshold);
    
    // Initialize all detectors
    this.logoDetector = new LogoDetector();
    this.heroDetector = new HeroDetector();
    this.heroSliderDetector = new HeroSliderDetector();
    this.announcementBarDetector = new AnnouncementBarDetector();
    this.contentSectionDetector = new ContentSectionDetector();
    this.faqDetector = new FAQDetector();
    this.searchBarDetector = new SearchBarDetector();
    this.ctaDetector = new CTADetector();
    this.navDetector = new NavDetector();
    this.iconDetector = new IconDetector();
    this.productTileDetector = new ProductTileDetector();
    this.productElementDetector = new ProductElementDetector();
    this.collectionDetector = new CollectionDetector();
    this.productPageDetector = new ProductPageDetector();
    this.buttonDetector = new ButtonDetector();
    this.linkDetector = new LinkDetector();
    this.sectionHeadlineDetector = new SectionHeadlineDetector();
    this.reviewStarDetector = new ReviewStarDetector();
    
    this.namingService = new NamingService();
  }

  /**
   * Identify element and generate classification
   */
  async identify(features: ElementFeatures): Promise<IdentifiedElement | null> {
    const scores: ClassificationScore[] = [];

    // 1. Structural sections (highest priority - containers)
    const announcementBar = this.announcementBarDetector.detect(features);
    if (announcementBar) {
      announcementBar.classificationName = this.namingService.generateName(announcementBar);
      return announcementBar;
    }

    const heroSlider = this.heroSliderDetector.detect(features);
    if (heroSlider) {
      heroSlider.classificationName = this.namingService.generateName(heroSlider);
      return heroSlider;
    }

    const heroSection = this.heroDetector.detectHeroSection(features);
    if (heroSection) {
      heroSection.classificationName = this.namingService.generateName(heroSection);
      this.heroSectionCache.set(features.element, features.element);
      return heroSection;
    }

    const faqSection = this.faqDetector.detectFAQSection(features);
    if (faqSection) {
      faqSection.classificationName = this.namingService.generateName(faqSection);
      this.faqSectionCache.set(features.element, features.element);
      return faqSection;
    }

    const contentSection = this.contentSectionDetector.detect(features);
    if (contentSection) {
      contentSection.classificationName = this.namingService.generateName(contentSection);
      return contentSection;
    }

    // 2. Header elements
    const logo = this.logoDetector.detect(features);
    if (logo) {
      logo.classificationName = this.namingService.generateName(logo);
      return logo;
    }

    const searchBar = this.searchBarDetector.detect(features);
    if (searchBar) {
      searchBar.classificationName = this.namingService.generateName(searchBar);
      return searchBar;
    }

    const hamburgerButton = this.navDetector.detectHamburgerButton(features);
    if (hamburgerButton) {
      hamburgerButton.classificationName = this.namingService.generateName(hamburgerButton);
      return hamburgerButton;
    }

    // 3. Hero elements (if in hero section)
    const heroElements = this.detectHeroElements(features);
    if (heroElements) {
      heroElements.classificationName = this.namingService.generateName(heroElements);
      return heroElements;
    }

    // 4. Product/Collection tiles
    const productTile = this.productTileDetector.detect(features);
    if (productTile) {
      productTile.classificationName = this.namingService.generateName(productTile);
      this.productTileCache.set(features.element, features.element);
      return productTile;
    }

    const collectionTile = this.collectionDetector.detectCollectionTile(features);
    if (collectionTile) {
      collectionTile.classificationName = this.namingService.generateName(collectionTile);
      this.collectionTileCache.set(features.element, features.element);
      return collectionTile;
    }

    // 5. Product tile sub-elements
    const productTileParent = this.getCachedProductTile(features.element);
    const productImage = this.productElementDetector.detectProductImage(features, productTileParent || undefined);
    if (productImage) {
      productImage.classificationName = this.namingService.generateName(productImage);
      return productImage;
    }

    const productName = this.productElementDetector.detectProductName(features, productTileParent || undefined);
    if (productName) {
      productName.classificationName = this.namingService.generateName(productName);
      return productName;
    }

    const productPrice = this.productElementDetector.detectProductPrice(features, productTileParent || undefined);
    if (productPrice) {
      productPrice.classificationName = this.namingService.generateName(productPrice);
      return productPrice;
    }

    const productButton = this.productElementDetector.detectProductButton(features, productTileParent || undefined);
    if (productButton) {
      productButton.classificationName = this.namingService.generateName(productButton);
      return productButton;
    }

    // 6. Collection sub-elements
    const collectionTileParent = this.getCachedCollectionTile(features.element);
    const collectionImage = this.collectionDetector.detectCollectionImage(features, collectionTileParent || undefined);
    if (collectionImage) {
      collectionImage.classificationName = this.namingService.generateName(collectionImage);
      return collectionImage;
    }

    const collectionName = this.collectionDetector.detectCollectionName(features, collectionTileParent || undefined);
    if (collectionName) {
      collectionName.classificationName = this.namingService.generateName(collectionName);
      return collectionName;
    }

    const collectionButton = this.collectionDetector.detectCollectionButton(features, collectionTileParent || undefined);
    if (collectionButton) {
      collectionButton.classificationName = this.namingService.generateName(collectionButton);
      return collectionButton;
    }

    // 7. Product page elements
    const productGallery = this.productPageDetector.detectProductGallery(features);
    if (productGallery) {
      productGallery.classificationName = this.namingService.generateName(productGallery);
      return productGallery;
    }

    const productGalleryImage = this.productPageDetector.detectProductGalleryImage(features);
    if (productGalleryImage) {
      productGalleryImage.classificationName = this.namingService.generateName(productGalleryImage);
      return productGalleryImage;
    }

    const productSwatch = this.productPageDetector.detectProductSwatch(features);
    if (productSwatch) {
      productSwatch.classificationName = this.namingService.generateName(productSwatch);
      return productSwatch;
    }

    const productQuantitySelector = this.productPageDetector.detectProductQuantitySelector(features);
    if (productQuantitySelector) {
      productQuantitySelector.classificationName = this.namingService.generateName(productQuantitySelector);
      return productQuantitySelector;
    }

    const productVariantSelector = this.productPageDetector.detectProductVariantSelector(features);
    if (productVariantSelector) {
      productVariantSelector.classificationName = this.namingService.generateName(productVariantSelector);
      return productVariantSelector;
    }

    // 8. FAQ questions
    const faqSectionParent = this.getCachedFAQSection(features.element);
    const faqQuestion = this.faqDetector.detectFAQQuestion(features, faqSectionParent || undefined);
    if (faqQuestion) {
      faqQuestion.classificationName = this.namingService.generateName(faqQuestion);
      return faqQuestion;
    }

    // 9. Specialized buttons
    const addToCartButton = this.buttonDetector.detectAddToCartButton(features);
    if (addToCartButton) {
      addToCartButton.classificationName = this.namingService.generateName(addToCartButton);
      return addToCartButton;
    }

    const zoomButton = this.buttonDetector.detectZoomButton(features);
    if (zoomButton) {
      zoomButton.classificationName = this.namingService.generateName(zoomButton);
      return zoomButton;
    }

    const sliderNavNext = this.buttonDetector.detectSliderNavNextButton(features);
    if (sliderNavNext) {
      sliderNavNext.classificationName = this.namingService.generateName(sliderNavNext);
      return sliderNavNext;
    }

    const sliderNavPrev = this.buttonDetector.detectSliderNavPreviousButton(features);
    if (sliderNavPrev) {
      sliderNavPrev.classificationName = this.namingService.generateName(sliderNavPrev);
      return sliderNavPrev;
    }

    const quantityPlus = this.buttonDetector.detectQuantitySelectorPlusButton(features);
    if (quantityPlus) {
      quantityPlus.classificationName = this.namingService.generateName(quantityPlus);
      return quantityPlus;
    }

    const quantityMinus = this.buttonDetector.detectQuantitySelectorMinusButton(features);
    if (quantityMinus) {
      quantityMinus.classificationName = this.namingService.generateName(quantityMinus);
      return quantityMinus;
    }

    // 10. CTA buttons
    const cta = this.ctaDetector.detect(features);
    if (cta) {
      cta.classificationName = this.namingService.generateName(cta);
      return cta;
    }

    // 11. Navigation
    const nav = this.navDetector.detect(features);
    if (nav) {
      nav.classificationName = this.namingService.generateName(nav);
      return nav;
    }

    // 12. Icons
    const icon = this.iconDetector.detect(features);
    if (icon) {
      icon.classificationName = this.namingService.generateName(icon);
      return icon;
    }

    // 13. Section headlines
    const sectionHeadline = this.sectionHeadlineDetector.detect(features);
    if (sectionHeadline) {
      sectionHeadline.classificationName = this.namingService.generateName(sectionHeadline);
      return sectionHeadline;
    }

    // 14. Review stars
    const reviewStar = this.reviewStarDetector.detect(features);
    if (reviewStar) {
      reviewStar.classificationName = this.namingService.generateName(reviewStar);
      return reviewStar;
    }

    // 15. Generic buttons
    const genericButton = this.buttonDetector.detectGenericButton(features);
    if (genericButton) {
      genericButton.classificationName = this.namingService.generateName(genericButton);
      return genericButton;
    }

    // 16. Generic links
    const link = this.linkDetector.detect(features);
    if (link) {
      link.classificationName = this.namingService.generateName(link);
      return link;
    }

    // 17. Fallback to rule-based classifier
    const ruleScore = this.ruleClassifier.classify(features);
    if (ruleScore) {
      scores.push(ruleScore);
    }

    // 18. Try ML classifier if enabled
    if (this.config.mlModel.enabled) {
      const mlScore = await this.mlClassifier.classify(features);
      if (mlScore) {
        scores.push(mlScore);
      }
    }

    // 19. Try vision classifier if enabled
    if (
      this.config.visualClassification.enabled &&
      this.shouldUseVision(features)
    ) {
      const visionScore = await this.visionClassifier.classify(features.element);
      if (visionScore) {
        scores.push(visionScore);
      }
    }

    // Combine scores
    if (scores.length === 0) {
      return null;
    }

    const result = this.confidenceScorer.combineScores(scores);

    const identified: IdentifiedElement = {
      element: features.element,
      type: result.type,
      confidence: result.confidence,
      selector: features.selector,
      classificationName: "",
      attributes: {},
    };

    identified.classificationName = this.namingService.generateName(identified);

    return identified;
  }

  /**
   * Detect hero elements
   */
  private detectHeroElements(features: ElementFeatures): IdentifiedElement | null {
    const heroSection = this.getCachedHeroSection(features.element);
    if (heroSection) {
      return this.heroDetector.detectHeroElements(features, heroSection);
    }
    return null;
  }

  /**
   * Get cached product tile parent
   */
  private getCachedProductTile(element: HTMLElement): HTMLElement | null {
    if (this.productTileCache.has(element)) {
      return this.productTileCache.get(element)!;
    }

    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      if (this.productTileCache.has(current)) {
        const tile = this.productTileCache.get(current)!;
        this.productTileCache.set(element, tile);
        return tile;
      }

      const classes = current.className.toLowerCase();
      const productKeywords = ["product", "item", "card", "tile"];
      if (productKeywords.some((keyword) => classes.includes(keyword))) {
        this.productTileCache.set(element, current);
        return current;
      }

      current = current.parentElement;
    }

    this.productTileCache.set(element, null);
    return null;
  }

  /**
   * Get cached collection tile parent
   */
  private getCachedCollectionTile(element: HTMLElement): HTMLElement | null {
    if (this.collectionTileCache.has(element)) {
      return this.collectionTileCache.get(element)!;
    }

    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      if (this.collectionTileCache.has(current)) {
        const tile = this.collectionTileCache.get(current)!;
        this.collectionTileCache.set(element, tile);
        return tile;
      }

      const classes = current.className.toLowerCase();
      const collectionKeywords = ["collection", "category", "group"];
      if (collectionKeywords.some((keyword) => classes.includes(keyword))) {
        this.collectionTileCache.set(element, current);
        return current;
      }

      current = current.parentElement;
    }

    this.collectionTileCache.set(element, null);
    return null;
  }

  /**
   * Get cached FAQ section parent
   */
  private getCachedFAQSection(element: HTMLElement): HTMLElement | null {
    if (this.faqSectionCache.has(element)) {
      return this.faqSectionCache.get(element)!;
    }

    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      if (this.faqSectionCache.has(current)) {
        const section = this.faqSectionCache.get(current)!;
        this.faqSectionCache.set(element, section);
        return section;
      }

      const classes = current.className.toLowerCase();
      const faqKeywords = ["faq", "frequently", "questions"];
      if (faqKeywords.some((keyword) => classes.includes(keyword))) {
        this.faqSectionCache.set(element, current);
        return current;
      }

      current = current.parentElement;
    }

    this.faqSectionCache.set(element, null);
    return null;
  }

  /**
   * Get cached hero section parent
   */
  private getCachedHeroSection(element: HTMLElement): HTMLElement | null {
    if (this.heroSectionCache.has(element)) {
      return this.heroSectionCache.get(element)!;
    }

    let current: HTMLElement | null = element;
    while (current && current !== document.body) {
      if (this.heroSectionCache.has(current)) {
        const section = this.heroSectionCache.get(current)!;
        this.heroSectionCache.set(element, section);
        return section;
      }

      const tag = current.tagName.toLowerCase();
      const classes = current.className.toLowerCase();
      if (tag === "section" && classes.includes("hero")) {
        this.heroSectionCache.set(element, current);
        return current;
      }

      current = current.parentElement;
    }

    this.heroSectionCache.set(element, null);
    return null;
  }

  /**
   * Check if element should use vision classification
   */
  private shouldUseVision(features: ElementFeatures): boolean {
    const { structural, content } = features;

    // Check user-specified selectors
    if (this.config.visualClassification.screenshotSelectors) {
      const matches = this.config.visualClassification.screenshotSelectors.some(
        (selector) => {
          try {
            return features.element.matches(selector);
          } catch {
            return false;
          }
        }
      );
      if (matches) return true;
    }

    // Check element types
    if (this.config.visualClassification.screenshotElementTypes) {
      const types = this.config.visualClassification.screenshotElementTypes;
      if (types.includes("logo") && structural.tagName === "img") return true;
      if (types.includes("icon") && content.hasIconClasses) return true;
    }

    // Check for SVG icons
    if (structural.tagName === "svg") return true;

    return false;
  }

  /**
   * Reset naming service counters and caches
   */
  reset(): void {
    this.namingService.reset();
    this.productTileCache.clear();
    this.collectionTileCache.clear();
    this.faqSectionCache.clear();
    this.heroSectionCache.clear();
  }
}
