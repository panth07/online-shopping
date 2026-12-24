export type ProductCategoryId = string;

export type ProductBadgeType =
  | 'Featured'
  | 'New'
  | 'Best Seller'
  | 'Limited'
  | 'Save 15%'
  | string;

export interface ProductSwatch {
  name: string;
  hex: string;
}

export interface ProductVariantOption {
  name: string;
  priceDelta?: number;
}

export interface ProductVariantGroup {
  label: string;
  options: ProductVariantOption[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategoryId;
  categoryLabel: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  badge?: ProductBadgeType;
  specTag: string;
  description: string;
  image: string;
  imageAlt: string;
  swatches: ProductSwatch[];
  variantGroup?: ProductVariantGroup;
  sections: Array<'featured' | 'new-arrivals' | 'best-sellers'>;
  inStock: boolean;
  stockCount?: number;
}

export interface CategoryItem {
  id: ProductCategoryId;
  name: string;
  tagline: string;
  productCount: number;
  image: string;
  imageAlt: string;
}

export interface PromoBannerItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
  tone: 'dark' | 'warm' | 'copper';
  badge?: string;
}

import { AppPage } from '../utils/routes';

export interface NavLinkItem {
  label: string;
  href: string;
  page?: AppPage;
  sectionId?: string;
  categoryFilter?: ProductCategoryId | 'all';
}

export interface CartItem {
  product: Product;
  selectedColor: string;
  selectedVariant?: string;
  unitPrice: number;
  quantity: number;
}

export type FulfillmentMethod = 'delivery' | 'pickup';

export interface OrderInquiryItem {
  productId: string;
  sku: string;
  name: string;
  selectedColor: string;
  variantLabel?: string;
  selectedVariant?: string;
  unitPrice: number;
  quantity: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
}

export interface DeliveryDetails {
  streetAddress: string;
  city: string;
  postalCode: string;
  notes: string;
}

export interface OrderTotals {
  totalQuantity: number;
  subtotal: number;
  shippingFee: number;
  total: number;
}

export interface WhatsAppSettings {
  rawNumber: string;
  e164Digits: string;
  displayNumber: string;
  businessName: string;
  pickupLocation: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
}

export type InquiryStatus =
  | 'pending_whatsapp_confirmation'
  | 'confirmed'
  | 'fulfilled'
  | 'cancelled';

export interface CustomerInquiryItemRecord {
  id?: number;
  productId: string;
  sku: string;
  name: string;
  selectedColor: string;
  variantLabel?: string;
  selectedVariant?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CustomerInquiryRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  fulfillmentMethod: FulfillmentMethod;
  streetAddress: string;
  city: string;
  postalCode: string;
  deliveryNotes: string;
  totalQuantity: number;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  whatsappNumber: string;
  whatsappMessage: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
  items: CustomerInquiryItemRecord[];
}

export interface DatabaseStats {
  products: number;
  categories: number;
  images: number;
  inquiries: number;
  reviews?: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  authorRole: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}
