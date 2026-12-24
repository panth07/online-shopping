export function sanitizePhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

const rawNumber =
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.trim() ||
  '+91 9974057958';

const businessName =
  (import.meta.env.VITE_WHATSAPP_BUSINESS_NAME as string | undefined)?.trim() ||
  'KADENCE Studio';

export const WHATSAPP_CONFIG = {
  rawNumber,
  e164Digits: sanitizePhoneDigits(rawNumber),
  displayNumber: rawNumber,
  businessName,
  pickupLocation: '742 Mercer Street, Suite 4B, Seattle, WA 98109',
  freeShippingThreshold: 150,
  standardShippingFee: 15,
} as const;
