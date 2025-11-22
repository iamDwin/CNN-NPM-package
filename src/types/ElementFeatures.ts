/**
 * Feature extraction types for DOM elements
 */

export interface StructuralFeatures {
  tagName: string;
  ariaRole: string | null;
  schemaOrgType: string | null;
  semanticTag: boolean;
  id: string | null;
  classes: string[];
  dataAttributes: Record<string, string>;
  altText: string | null;
}

export interface LayoutFeatures {
  boundingBox: DOMRect;
  width: number;
  height: number;
  aspectRatio: number;
  position: {
    top: number;
    left: number;
    right: number;
    bottom: number;
  };
  visibility: boolean;
  zIndex: number;
  isVisible: boolean;
}

export interface ContentFeatures {
  innerText: string;
  textTokens: string[];
  imageUrl: string | null;
  iconFonts: string[];
  hasIconClasses: boolean;
}

export interface ElementFeatures {
  element: HTMLElement;
  structural: StructuralFeatures;
  layout: LayoutFeatures;
  content: ContentFeatures;
  selector: string;
}

