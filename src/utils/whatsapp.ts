import { WHATSAPP_CONFIG, sanitizePhoneDigits } from '../config/whatsapp';
import {
  CustomerDetails,
  DeliveryDetails,
  FulfillmentMethod,
  OrderInquiryItem,
  OrderTotals,
  WhatsAppSettings,
} from '../types/store';

function sanitizeField(raw: string, fallback = ''): string {
  const cleaned = raw
    .replace(/[\r\n]+/g, ' ')
    .replace(/[*_~`]/g, '')
    .trim();
  return cleaned || fallback;
}

export function getProductUrl(productId: string, origin?: string): string {
  const base =
    origin ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://kadencegear.com');
  return `${base.replace(/\/+$/, '')}/?product=${encodeURIComponent(productId)}`;
}

export function calculateOrderTotals(
  items: OrderInquiryItem[],
  fulfillment: FulfillmentMethod,
  settings: WhatsAppSettings = WHATSAPP_CONFIG
): OrderTotals {
  const totalQuantity = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPrice) * Math.max(0, item.quantity),
    0
  );

  const shippingFee =
    fulfillment === 'pickup' ||
    subtotal === 0 ||
    subtotal >= settings.freeShippingThreshold
      ? 0
      : settings.standardShippingFee;

  return {
    totalQuantity,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };
}

export interface BuildWhatsAppMessageInput {
  items: OrderInquiryItem[];
  customer: CustomerDetails;
  fulfillment: FulfillmentMethod;
  delivery: DeliveryDetails;
  settings?: WhatsAppSettings;
  orderId?: string | null;
  siteOrigin?: string;
}

export function buildWhatsAppInquiryMessage({
  items,
  customer,
  fulfillment,
  delivery,
  settings = WHATSAPP_CONFIG,
  orderId,
  siteOrigin,
}: BuildWhatsAppMessageInput): string {
  const totals = calculateOrderTotals(items, fulfillment, settings);
  const lines: string[] = [
    `Hello! I want to place an order with ${sanitizeField(settings.businessName, 'KADENCE Studio')}.`,
    '',
    'Order Details:',
    `Order ID: ${orderId ? sanitizeField(orderId) : 'Pending Reference'}`,
    '',
    `Customer Name: ${sanitizeField(customer.fullName, 'Not provided')}`,
    `Phone: ${sanitizeField(customer.phone, 'Not provided')}`,
  ];

  if (customer.email.trim()) {
    lines.push(`Email: ${sanitizeField(customer.email)}`);
  }

  lines.push('');

  items.forEach((item, index) => {
    const lineTotal = item.unitPrice * item.quantity;
    const prefix = items.length > 1 ? `Item ${index + 1} - ` : '';
    lines.push(`${prefix}Product: ${sanitizeField(item.name, 'Product')}`);
    lines.push(`Product ID: ${sanitizeField(item.productId)} (SKU: ${sanitizeField(item.sku)})`);
    lines.push(`Colour / Finish: ${sanitizeField(item.selectedColor, 'Standard')}`);
    if (item.selectedVariant) {
      const sizeOrVarLabel = item.variantLabel
        ? sanitizeField(item.variantLabel)
        : 'Size / Variation';
      lines.push(`${sizeOrVarLabel}: ${sanitizeField(item.selectedVariant)}`);
    }
    lines.push(`Quantity: ${item.quantity}`);
    lines.push(`Price: $${item.unitPrice.toLocaleString('en-US')}`);
    lines.push(`Line Total: $${lineTotal.toLocaleString('en-US')}`);
    lines.push(`Product URL: ${getProductUrl(item.productId, siteOrigin)}`);
    lines.push('');
  });

  lines.push(`Total Quantity: ${totals.totalQuantity}`);
  lines.push(`Subtotal: $${totals.subtotal.toLocaleString('en-US')}`);
  if (fulfillment === 'pickup') {
    lines.push(`Fulfillment: Studio Pickup ($0) — ${sanitizeField(settings.pickupLocation)}`);
  } else {
    const shippingLabel =
      totals.shippingFee === 0
        ? 'Complimentary Express ($0)'
        : `$${totals.shippingFee.toLocaleString('en-US')}`;
    lines.push(`Shipping: ${shippingLabel}`);
  }
  lines.push(`Total Amount: $${totals.total.toLocaleString('en-US')}`);

  if (fulfillment === 'delivery') {
    const addressParts = [
      sanitizeField(delivery.streetAddress),
      sanitizeField(delivery.city),
      sanitizeField(delivery.postalCode),
    ].filter(Boolean);
    lines.push('');
    lines.push(`Delivery Address: ${addressParts.join(', ') || 'Not provided'}`);
    if (delivery.notes.trim()) {
      lines.push(`Delivery Notes: ${sanitizeField(delivery.notes)}`);
    }
  }

  lines.push('');
  lines.push(
    'Please confirm my order and share the delivery details. (Awaiting business confirmation)'
  );
  lines.push('');
  lines.push('Thank you!');

  return lines.join('\n');
}

export function buildWhatsAppUrl(
  message: string,
  businessPhone = WHATSAPP_CONFIG.e164Digits
): string {
  const digits = sanitizePhoneDigits(businessPhone) || WHATSAPP_CONFIG.e164Digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
