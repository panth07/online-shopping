import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Store,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  CustomerDetails,
  DeliveryDetails,
  FulfillmentMethod,
  OrderInquiryItem,
} from '../../types/store';
import {
  buildWhatsAppInquiryMessage,
  buildWhatsAppUrl,
  calculateOrderTotals,
} from '../../utils/whatsapp';
import { Badge } from './Badge';
import { Button } from './Button';
import { WhatsAppIcon } from './WhatsAppIcon';

interface WhatsAppOrderPanelProps {
  items: OrderInquiryItem[];
  onBack?: () => void;
  backLabel?: string;
  onCompleteReset?: () => void;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  streetAddress?: string;
  city?: string;
  postalCode?: string;
}

export const WhatsAppOrderPanel: React.FC<WhatsAppOrderPanelProps> = ({
  items,
  onBack,
  backLabel = 'Back to Product Details',
  onCompleteReset,
}) => {
  const { whatsappSettings, createCustomerInquiry } = useStore();
  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: '',
    phone: '',
    email: '',
  });

  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('delivery');

  const [delivery, setDelivery] = useState<DeliveryDetails>({
    streetAddress: '',
    city: '',
    postalCode: '',
    notes: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showMessagePreview, setShowMessagePreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedInquiryId, setSavedInquiryId] = useState<string | null>(null);
  const [serverMessageOverride, setServerMessageOverride] = useState<string | null>(null);
  const [handoffOpened, setHandoffOpened] = useState(false);
  const [copied, setCopied] = useState(false);

  const totals = useMemo(
    () => calculateOrderTotals(items, fulfillment, whatsappSettings),
    [items, fulfillment, whatsappSettings]
  );

  const siteOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://kadencegear.com';

  const baseMessageText = useMemo(
    () =>
      buildWhatsAppInquiryMessage({
        items,
        customer,
        fulfillment,
        delivery,
        settings: whatsappSettings,
        orderId: savedInquiryId,
        siteOrigin,
      }),
    [items, customer, fulfillment, delivery, whatsappSettings, savedInquiryId, siteOrigin]
  );

  const messageText = serverMessageOverride || baseMessageText;

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(messageText, whatsappSettings.e164Digits),
    [messageText, whatsappSettings.e164Digits]
  );

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (items.length === 0 || items.some((i) => !i.productId || i.quantity < 1 || i.unitPrice <= 0)) {
      setSubmitError('Please select a valid product and quantity before ordering.');
      return false;
    }
    if (customer.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    const phoneDigits = customer.phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 18) {
      nextErrors.phone = 'Enter a valid phone or WhatsApp number (7–18 digits).';
    }
    if (fulfillment === 'delivery') {
      if (!delivery.streetAddress.trim()) {
        nextErrors.streetAddress = 'Street address is required for delivery.';
      }
      if (!delivery.city.trim()) {
        nextErrors.city = 'City is required for delivery.';
      }
      if (!delivery.postalCode.trim()) {
        nextErrors.postalCode = 'Postal code is required for delivery.';
      }
    }
    setSubmitError(null);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleOpenWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    let finalMsg = baseMessageText;
    try {
      const created = await createCustomerInquiry({
        items,
        customer,
        fulfillment,
        delivery,
        whatsappMessage: baseMessageText,
      });
      if (created?.id) {
        setSavedInquiryId(created.id);
        finalMsg = buildWhatsAppInquiryMessage({
          items: created.items.map((srvItem) => ({
            productId: srvItem.productId,
            sku: srvItem.sku,
            name: srvItem.name,
            selectedColor: srvItem.selectedColor,
            variantLabel: srvItem.variantLabel,
            selectedVariant: srvItem.selectedVariant,
            unitPrice: srvItem.unitPrice,
            quantity: srvItem.quantity,
          })),
          customer,
          fulfillment,
          delivery,
          settings: whatsappSettings,
          orderId: created.id,
          siteOrigin,
        });
        setServerMessageOverride(finalMsg);
      }
    } catch (err) {
      // Allow WhatsApp inquiry handoff only if backend is unreachable, otherwise show validation error
      const msg = err instanceof Error ? err.message : '';
      if (msg && !msg.includes('Failed to fetch') && !msg.includes('NetworkError')) {
        setSubmitError(msg);
        setSubmitting(false);
        return;
      }
    } finally {
      setSubmitting(false);
    }
    const targetUrl = buildWhatsAppUrl(finalMsg, whatsappSettings.e164Digits);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    setHandoffOpened(true);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setShowMessagePreview(true);
    }
  };

  if (handoffOpened) {
    return (
      <div className="space-y-5 animate-fade-slide-up">
        <div className="rounded-[var(--radius-md)] border border-[var(--color-warning)]/35 bg-[var(--color-warning-soft)]/55 p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-2.5">
            <Badge tone="accent" dot>
              Awaiting Business Confirmation
            </Badge>
          </div>
          <h4 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
            WhatsApp Inquiry Ready — Order Not Yet Confirmed
          </h4>
          <p className="mt-2 text-xs sm:text-sm text-[var(--color-ink-secondary)] leading-relaxed">
            Your order inquiry for{' '}
            <strong className="text-[var(--color-ink-primary)]">
              {totals.totalQuantity} {totals.totalQuantity === 1 ? 'item' : 'items'} (${totals.total})
            </strong>{' '}
            was opened for{' '}
            <span className="font-mono text-[var(--color-ink-primary)]">
              {whatsappSettings.displayNumber}
            </span>
            . Actual order confirmation happens only after {whatsappSettings.businessName}{' '}
            receives your WhatsApp message and replies to confirm stock and payment.
          </p>
        </div>

        {/* Summary Snapshot */}
        <div className="rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 space-y-2 text-xs">
          {savedInquiryId && (
            <div className="flex items-center justify-between text-[var(--color-ink-secondary)]">
              <span>Saved Inquiry Reference</span>
              <span className="font-mono font-semibold text-[var(--color-accent)]">
                {savedInquiryId}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between text-[var(--color-ink-secondary)]">
            <span>Recipient Business</span>
            <span className="font-mono font-medium text-[var(--color-ink-primary)]">
              {whatsappSettings.businessName} ({whatsappSettings.displayNumber})
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--color-ink-secondary)]">
            <span>Customer</span>
            <span className="font-medium text-[var(--color-ink-primary)]">
              {customer.fullName} · {customer.phone}
            </span>
          </div>
          <div className="flex items-center justify-between text-[var(--color-ink-secondary)]">
            <span>Fulfillment</span>
            <span className="font-medium text-[var(--color-ink-primary)]">
              {fulfillment === 'delivery'
                ? `${delivery.streetAddress}, ${delivery.city}`
                : 'Seattle Studio Pickup'}
            </span>
          </div>
          <div className="pt-2 border-t border-[var(--color-border-subtle)] flex items-center justify-between font-semibold text-sm text-[var(--color-ink-primary)]">
            <span>Estimated Total</span>
            <span className="font-mono tabular-nums">${totals.total}</span>
          </div>
        </div>

        {/* Message Preview */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)] mb-1.5">
            Pre-filled WhatsApp Message
          </p>
          <pre className="max-h-44 overflow-y-auto whitespace-pre-wrap rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/70 p-3 font-mono text-[11px] text-[var(--color-ink-primary)] leading-relaxed">
            {messageText}
          </pre>
        </div>

        {/* Handoff Recovery Actions */}
        <div className="space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Button
              variant="whatsapp"
              fullWidth
              size="lg"
              leftIcon={<WhatsAppIcon className="h-4 w-4" />}
              rightIcon={<ExternalLink className="h-4 w-4" />}
            >
              Re-open WhatsApp Chat
            </Button>
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="outline"
              size="md"
              leftIcon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              onClick={handleCopyMessage}
            >
              {copied ? 'Copied!' : 'Copy Message'}
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setHandoffOpened(false);
                setServerMessageOverride(null);
                if (onCompleteReset) onCompleteReset();
              }}
            >
              Edit Inquiry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleOpenWhatsApp} noValidate className="space-y-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </button>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-accent-hover)]"
        >
          {submitError}
        </div>
      )}

      {/* Order Items & Price Calculation Summary */}
      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
            Inquiry Summary ({totals.totalQuantity}{' '}
            {totals.totalQuantity === 1 ? 'unit' : 'units'})
          </span>
          <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
            To: {whatsappSettings.displayNumber}
          </span>
        </div>

        <ul className="divide-y divide-[var(--color-border-subtle)]/70">
          {items.map((item, index) => (
            <li
              key={`${item.productId}-${item.selectedColor}-${item.selectedVariant ?? index}`}
              className="py-2 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-xs"
            >
              <div className="min-w-0">
                <p className="font-display font-semibold text-[var(--color-ink-primary)] truncate">
                  {item.name}
                </p>
                <p className="text-[11px] text-[var(--color-ink-secondary)]">
                  ID: <span className="font-mono">{item.productId}</span> · {item.selectedColor}
                  {item.selectedVariant ? ` · ${item.selectedVariant}` : ''}
                </p>
              </div>
              <div className="text-right shrink-0 font-mono tabular-nums">
                <p className="font-semibold text-[var(--color-ink-primary)]">
                  ${item.unitPrice * item.quantity}
                </p>
                <p className="text-[10px] text-[var(--color-ink-muted)]">
                  ${item.unitPrice} × {item.quantity}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="pt-2.5 border-t border-[var(--color-border-subtle)] space-y-1 text-xs">
          <div className="flex justify-between text-[var(--color-ink-secondary)]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">${totals.subtotal}</span>
          </div>
          <div className="flex justify-between text-[var(--color-ink-secondary)]">
            <span>
              {fulfillment === 'pickup' ? 'Studio Pickup' : 'Estimated Shipping'}
            </span>
            <span className="font-mono tabular-nums">
              {totals.shippingFee === 0 ? 'FREE ($0)' : `$${totals.shippingFee}`}
            </span>
          </div>
          <div className="flex justify-between font-semibold text-sm text-[var(--color-ink-primary)] pt-1">
            <span>Estimated Total</span>
            <span className="font-mono tabular-nums">${totals.total}</span>
          </div>
        </div>
      </div>

      {/* Customer Name & Contact Details (Step 3.6) */}
      <div className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
          1. Customer Contact Details
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="wa-full-name"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Full Name <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input
              id="wa-full-name"
              type="text"
              value={customer.fullName}
              onChange={(e) => {
                setCustomer((prev) => ({ ...prev, fullName: e.target.value }));
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              placeholder="Alex Morgan"
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
            />
            {errors.fullName && (
              <p className="mt-1 text-[11px] text-[var(--color-accent)]">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="wa-phone"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Phone / WhatsApp <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input
              id="wa-phone"
              type="tel"
              value={customer.phone}
              onChange={(e) => {
                setCustomer((prev) => ({ ...prev, phone: e.target.value }));
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              placeholder="+1 206 555 0192"
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
            />
            {errors.phone && (
              <p className="mt-1 text-[11px] text-[var(--color-accent)]">{errors.phone}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="wa-email"
            className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
          >
            Email <span className="text-[var(--color-ink-muted)] font-normal">(Optional)</span>
          </label>
          <input
            id="wa-email"
            type="email"
            value={customer.email}
            onChange={(e) =>
              setCustomer((prev) => ({ ...prev, email: e.target.value }))
            }
            placeholder="alex@example.com"
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Fulfillment Method & Conditional Delivery Address (Step 3.7) */}
      <div className="space-y-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
          2. Fulfillment &amp; Delivery Address
        </p>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-[var(--radius-sm)] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)]">
          <button
            type="button"
            onClick={() => setFulfillment('delivery')}
            className={`flex items-center justify-center gap-1.5 h-9 rounded-[var(--radius-xs)] text-xs font-medium transition-all cursor-pointer ${
              fulfillment === 'delivery'
                ? 'bg-[var(--color-bg-surface)] text-[var(--color-ink-primary)] shadow-xs border border-[var(--color-border-subtle)]'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
            }`}
          >
            <Truck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            <span>Delivery</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFulfillment('pickup');
              setErrors((prev) => ({
                ...prev,
                streetAddress: undefined,
                city: undefined,
                postalCode: undefined,
              }));
            }}
            className={`flex items-center justify-center gap-1.5 h-9 rounded-[var(--radius-xs)] text-xs font-medium transition-all cursor-pointer ${
              fulfillment === 'pickup'
                ? 'bg-[var(--color-bg-surface)] text-[var(--color-ink-primary)] shadow-xs border border-[var(--color-border-subtle)]'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
            }`}
          >
            <Store className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            <span>Studio Pickup</span>
          </button>
        </div>

        {fulfillment === 'delivery' ? (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="wa-street"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Street Address <span className="text-[var(--color-accent)]">*</span>
              </label>
              <input
                id="wa-street"
                type="text"
                value={delivery.streetAddress}
                onChange={(e) => {
                  setDelivery((prev) => ({ ...prev, streetAddress: e.target.value }));
                  if (errors.streetAddress) {
                    setErrors((prev) => ({ ...prev, streetAddress: undefined }));
                  }
                }}
                placeholder="410 Pine St, Apt 5C"
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
              />
              {errors.streetAddress && (
                <p className="mt-1 text-[11px] text-[var(--color-accent)]">
                  {errors.streetAddress}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="wa-city"
                  className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
                >
                  City <span className="text-[var(--color-accent)]">*</span>
                </label>
                <input
                  id="wa-city"
                  type="text"
                  value={delivery.city}
                  onChange={(e) => {
                    setDelivery((prev) => ({ ...prev, city: e.target.value }));
                    if (errors.city) setErrors((prev) => ({ ...prev, city: undefined }));
                  }}
                  placeholder="Seattle, WA"
                  className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
                />
                {errors.city && (
                  <p className="mt-1 text-[11px] text-[var(--color-accent)]">{errors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="wa-postal"
                  className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
                >
                  Postal Code <span className="text-[var(--color-accent)]">*</span>
                </label>
                <input
                  id="wa-postal"
                  type="text"
                  value={delivery.postalCode}
                  onChange={(e) => {
                    setDelivery((prev) => ({ ...prev, postalCode: e.target.value }));
                    if (errors.postalCode) {
                      setErrors((prev) => ({ ...prev, postalCode: undefined }));
                    }
                  }}
                  placeholder="98101"
                  className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
                />
                {errors.postalCode && (
                  <p className="mt-1 text-[11px] text-[var(--color-accent)]">
                    {errors.postalCode}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="wa-notes"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Delivery Notes{' '}
                <span className="text-[var(--color-ink-muted)] font-normal">(Optional)</span>
              </label>
              <input
                id="wa-notes"
                type="text"
                value={delivery.notes}
                onChange={(e) =>
                  setDelivery((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Gate code or preferred delivery window"
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/70 p-3 text-xs text-[var(--color-ink-secondary)] flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[var(--color-ink-primary)]">
                Pickup at {whatsappSettings.businessName}
              </p>
              <p className="mt-0.5">{whatsappSettings.pickupLocation} (No delivery address needed)</p>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Pre-filled Message Preview */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowMessagePreview((prev) => !prev)}
          className="text-xs font-mono text-[var(--color-ink-secondary)] underline decoration-[var(--color-border-strong)] underline-offset-4 hover:text-[var(--color-ink-primary)] cursor-pointer"
        >
          {showMessagePreview ? 'Hide WhatsApp Message Preview' : 'Preview WhatsApp Message'}
        </button>

        {showMessagePreview && (
          <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/60 p-3 font-mono text-[11px] text-[var(--color-ink-primary)] leading-relaxed">
            {messageText}
          </pre>
        )}
      </div>

      {/* Submit + Non-Confirmation Disclosure */}
      <div className="pt-2 border-t border-[var(--color-border-subtle)] space-y-2.5">
        <Button
          type="submit"
          variant="whatsapp"
          fullWidth
          size="lg"
          disabled={submitting}
          leftIcon={<WhatsAppIcon className="h-4 w-4" />}
          rightIcon={<ExternalLink className="h-4 w-4" />}
        >
          {submitting
            ? 'Saving Inquiry...'
            : `Open WhatsApp with Inquiry — $${totals.total}`}
        </Button>

        <p className="flex items-start gap-1.5 text-[11px] text-[var(--color-ink-muted)] leading-snug">
          <Clock className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--color-accent)]" />
          <span>
            Opening WhatsApp sends an inquiry, not a confirmed order. Your order is confirmed
            only once {whatsappSettings.businessName} replies on WhatsApp.
          </span>
        </p>
      </div>
    </form>
  );
};
