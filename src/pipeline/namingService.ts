/**
 * Naming Service - Generate classification names following taxonomy rules
 */

import { IdentifiedElement, ElementType } from '../types/IdentifiedElement.js';

export class NamingService {
  private counters: Map<string, number> = new Map();

  /**
   * Generate classification name for an element
   */
  generateName(identified: IdentifiedElement): string {
    const { type, metadata } = identified;

    // Reset counters for new classification run
    // (In real implementation, this would be called once per classification run)

    // Handle types with product/collection names
    if (metadata?.productName && this.isProductType(type)) {
      return this.generateProductName(type, metadata.productName, metadata.index);
    }

    if (metadata?.collectionName && this.isCollectionType(type)) {
      return this.generateCollectionName(type, metadata.collectionName, metadata.index);
    }

    // Handle types with labels
    if (metadata?.menuLabel && type === 'menu_link') {
      return this.generateMenuLinkName(metadata.menuLabel, metadata.index);
    }

    if (metadata?.buttonLabel && type === 'cta_button') {
      return this.generateButtonName(metadata.buttonLabel, metadata.index);
    }

    if (metadata?.linkLabel && type === 'link') {
      return this.generateLinkName(metadata.linkLabel, metadata.index);
    }

    if (metadata?.platform && type === 'social_link') {
      return `${metadata.platform}_link`;
    }

    // Handle numbered types
    return this.generateNumberedName(type);
  }

  /**
   * Generate product-related name
   */
  private generateProductName(
    type: ElementType,
    productName: string,
    index?: number
  ): string {
    const cleanName = this.cleanName(productName);
    const baseName = this.getProductTypeBaseName(type);
    
    if (index && index > 1) {
      return `${cleanName}_${baseName}_${index}`;
    }
    
    return `${cleanName}_${baseName}`;
  }

  /**
   * Generate collection-related name
   */
  private generateCollectionName(
    type: ElementType,
    collectionName: string,
    index?: number
  ): string {
    const cleanName = this.cleanName(collectionName);
    const baseName = this.getCollectionTypeBaseName(type);
    
    if (index && index > 1) {
      return `${cleanName}_${baseName}_${index}`;
    }
    
    return `${cleanName}_${baseName}`;
  }

  /**
   * Generate menu link name
   */
  private generateMenuLinkName(label: string, index?: number): string {
    const cleanLabel = this.cleanName(label);
    const count = this.getCount(`menu_link_${cleanLabel}`);
    
    if (count > 1 || index) {
      return `${cleanLabel}_menu_link_${index || count}`;
    }
    
    return `${cleanLabel}_menu_link`;
  }

  /**
   * Generate button name
   */
  private generateButtonName(label: string, index?: number): string {
    const cleanLabel = this.cleanName(label);
    const count = this.getCount(`button_${cleanLabel}`);
    
    if (count > 1 || index) {
      return `${cleanLabel}_button_${index || count}`;
    }
    
    return `${cleanLabel}_button_1`;
  }

  /**
   * Generate link name
   */
  private generateLinkName(label: string, index?: number): string {
    const cleanLabel = this.cleanName(label);
    const count = this.getCount(`link_${cleanLabel}`);
    
    if (count > 1 || index) {
      return `${cleanLabel}_link_${index || count}`;
    }
    
    return `${cleanLabel}_link_1`;
  }

  /**
   * Generate numbered name for element type
   */
  private generateNumberedName(type: ElementType): string {
    const baseName = this.getTypeBaseName(type);
    const count = this.getCount(baseName);
    
    if (count === 1) {
      return baseName;
    }
    
    return `${baseName}_${count}`;
  }

  /**
   * Get base name for element type
   */
  private getTypeBaseName(type: ElementType): string {
    const nameMap: Record<string, string> = {
      'header': 'header',
      'footer': 'footer',
      'announcement_bar': 'announcement_bar',
      'hero_section': 'hero_section',
      'content_section': 'content_section',
      'faq_section': 'faq_section',
      'hero_slider': 'hero_slider',
      'header_logo': 'header_logo',
      'header_nav_button': 'header_nav_button',
      'header_search_bar': 'header_search_bar',
      'header_search_icon': 'header_search_icon',
      'header_cart_icon': 'header_cart_icon',
      'menu_link': 'menu_link',
      'footer_link': 'footer_link',
      'social_link': 'link',
      'hero_headline': 'headline',
      'hero_image': 'hero_image',
      'hero_video': 'hero_video',
      'hero_button': 'hero_button',
      'product_tile': 'product_tile',
      'product_image': 'product_image',
      'product_name': 'product_name',
      'product_price': 'product_price',
      'product_button': 'product_button',
      'collection_tile': 'collection_tile',
      'collection_image': 'collection_image',
      'collection_name': 'collection_name',
      'collection_button': 'collection_button',
      'product_gallery': 'product_gallery',
      'product_swatch': 'product_swatch',
      'product_quantity_selector': 'product_quantity_selector',
      'product_variant_selector': 'product_variant_selector',
      'faq_question': 'faq_question',
      'cta_button': 'cta_button',
      'button': 'button',
      'link': 'link',
      'image': 'image',
      'video': 'video',
      'iframe': 'iframe',
      'section_headline': 'section_headline',
      'form': 'form',
      'review_star': 'review_star',
      'icon': 'icon',
      'uncertain': 'uncertain',
    };

    return nameMap[type] || type;
  }

  /**
   * Get product type base name
   */
  private getProductTypeBaseName(type: ElementType): string {
    const nameMap: Record<string, string> = {
      'product_tile': 'product_tile',
      'product_image': 'product_image',
      'product_name': 'product_name',
      'product_price': 'product_price',
      'product_button': 'product_button',
    };

    return nameMap[type] || 'product';
  }

  /**
   * Get collection type base name
   */
  private getCollectionTypeBaseName(type: ElementType): string {
    const nameMap: Record<string, string> = {
      'collection_tile': 'collection_tile',
      'collection_image': 'collection_image',
      'collection_name': 'collection_name',
      'collection_button': 'collection_button',
    };

    return nameMap[type] || 'collection';
  }

  /**
   * Check if type is product-related
   */
  private isProductType(type: ElementType): boolean {
    return type.startsWith('product_');
  }

  /**
   * Check if type is collection-related
   */
  private isCollectionType(type: ElementType): boolean {
    return type.startsWith('collection_');
  }

  /**
   * Clean name for use in classification
   */
  private cleanName(name: string): string {
    return name
      .replace(/[^a-z0-9\s]/gi, '')
      .replace(/\s+/g, '_')
      .toLowerCase()
      .substring(0, 30);
  }

  /**
   * Get and increment counter for a base name
   */
  private getCount(baseName: string): number {
    const current = this.counters.get(baseName) || 0;
    this.counters.set(baseName, current + 1);
    return current + 1;
  }

  /**
   * Reset counters (call at start of new classification run)
   */
  reset(): void {
    this.counters.clear();
  }
}

