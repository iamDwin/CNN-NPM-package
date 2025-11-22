/**
 * Classification result types
 */

export type ElementType =
  | 'header'
  | 'footer'
  | 'announcement_bar'
  | 'hero_section'
  | 'content_section'
  | 'faq_section'
  | 'hero_slider'
  | 'header_logo'
  | 'header_nav_button'
  | 'header_search_bar'
  | 'header_search_icon'
  | 'header_cart_icon'
  | 'menu_link'
  | 'footer_link'
  | 'social_link'
  | 'hero_headline'
  | 'hero_image'
  | 'hero_video'
  | 'hero_button'
  | 'product_tile'
  | 'product_image'
  | 'product_name'
  | 'product_price'
  | 'product_button'
  | 'collection_tile'
  | 'collection_image'
  | 'collection_name'
  | 'collection_button'
  | 'product_gallery'
  | 'product_swatch'
  | 'product_quantity_selector'
  | 'product_variant_selector'
  | 'faq_question'
  | 'cta_button'
  | 'button'
  | 'link'
  | 'image'
  | 'video'
  | 'iframe'
  | 'section_headline'
  | 'form'
  | 'review_star'
  | 'icon'
  | 'uncertain';

export interface IdentifiedElement {
  element: HTMLElement;
  type: ElementType;
  confidence: number;
  selector: string;
  classificationName: string;
  attributes: Record<string, any>;
  metadata?: {
    productName?: string;
    collectionName?: string;
    menuLabel?: string;
    buttonLabel?: string;
    linkLabel?: string;
    platform?: string;
    index?: number;
  };
}

export interface ClassificationResult {
  type: ElementType;
  confidence: number;
  selector: string;
  attributes: Record<string, any>;
  classificationName: string;
}

export interface ClassificationScore {
  type: ElementType;
  confidence: number;
  source: 'rule' | 'ml' | 'vision';
}

