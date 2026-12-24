import React, { useState } from 'react';
import { Check, ExternalLink, RotateCcw, Save } from 'lucide-react';
import { sanitizePhoneDigits } from '../../config/whatsapp';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { Button } from '../ui/Button';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';

export const SettingsTab: React.FC = () => {
  const { whatsappSettings, updateWhatsappSettings, resetStoreToDefaults } =
    useStore();

  const [businessName, setBusinessName] = useState(whatsappSettings.businessName);
  const [rawNumber, setRawNumber] = useState(whatsappSettings.rawNumber);
  const [pickupLocation, setPickupLocation] = useState(
    whatsappSettings.pickupLocation
  );
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    String(whatsappSettings.freeShippingThreshold)
  );
  const [standardShippingFee, setStandardShippingFee] = useState(
    String(whatsappSettings.standardShippingFee)
  );
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewDigits = sanitizePhoneDigits(rawNumber);
  const sampleUrl = buildWhatsAppUrl(
    `Hello ${businessName || 'Studio'}, this is a test inquiry from the Admin Console.`,
    previewDigits
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (previewDigits.length < 7) {
      setError('Please enter a valid international WhatsApp number (at least 7 digits).');
      return;
    }

    try {
      await updateWhatsappSettings({
        businessName: businessName.trim() || 'KADENCE Studio',
        rawNumber: rawNumber.trim(),
        displayNumber: rawNumber.trim(),
        e164Digits: previewDigits,
        pickupLocation: pickupLocation.trim() || whatsappSettings.pickupLocation,
        freeShippingThreshold: Math.max(0, Number(freeShippingThreshold) || 0),
        standardShippingFee: Math.max(0, Number(standardShippingFee) || 0),
      });

      setError(null);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h3 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
          WhatsApp &amp; Storefront Settings
        </h3>
        <p className="text-xs text-[var(--color-ink-secondary)]">
          Updates immediately apply to all storefront &ldquo;Order on WhatsApp&rdquo; buttons,
          bag inquiries, and footer links.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 sm:p-6 space-y-4"
      >
        {error && (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] bg-[var(--color-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--color-accent-hover)]"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="set-wa-number"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Business WhatsApp Number <span className="text-[var(--color-accent)]">*</span>
            </label>
            <input
              id="set-wa-number"
              type="text"
              required
              value={rawNumber}
              onChange={(e) => setRawNumber(e.target.value)}
              placeholder="+91 9974057958"
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 font-mono text-sm focus:border-[var(--color-accent)] focus:outline-none"
            />
            <p className="mt-1 font-mono text-[11px] text-[var(--color-ink-muted)]">
              Normalized endpoint: wa.me/{previewDigits || '—'}
            </p>
          </div>

          <div>
            <label
              htmlFor="set-wa-name"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Business Display Name
            </label>
            <input
              id="set-wa-name"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="KADENCE Studio"
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="set-pickup"
            className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
          >
            Studio Pickup Address
          </label>
          <input
            id="set-pickup"
            type="text"
            value={pickupLocation}
            onChange={(e) => setPickupLocation(e.target.value)}
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="set-free-ship"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Free Shipping Threshold ($)
            </label>
            <input
              id="set-free-ship"
              type="number"
              min="0"
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 font-mono text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="set-ship-fee"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Standard Shipping Fee ($)
            </label>
            <input
              id="set-ship-fee"
              type="number"
              min="0"
              value={standardShippingFee}
              onChange={(e) => setStandardShippingFee(e.target.value)}
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3 font-mono text-sm"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            variant={saved ? 'whatsapp' : 'primary'}
            leftIcon={saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          >
            {saved ? 'Settings Saved' : 'Save WhatsApp Settings'}
          </Button>

          <a href={sampleUrl} target="_blank" rel="noopener noreferrer">
            <Button
              variant="outline"
              leftIcon={<WhatsAppIcon className="h-4 w-4 text-[#1D7A4C]" />}
              rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
            >
              Test WhatsApp Link
            </Button>
          </a>
        </div>
      </form>

      {/* Catalog Reset Card */}
      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="font-display text-sm font-semibold text-[var(--color-ink-primary)]">
            Reset Storefront Demo Data
          </h4>
          <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
            Restore original Kadence catalog products, categories, pricing, and default WhatsApp settings.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={async () => {
            await resetStoreToDefaults();
            setRawNumber('+91 9974057958');
            setBusinessName('KADENCE Studio');
            setPickupLocation('742 Mercer Street, Suite 4B, Seattle, WA 98109');
            setFreeShippingThreshold('150');
            setStandardShippingFee('15');
            setSaved(true);
            window.setTimeout(() => setSaved(false), 1800);
          }}
        >
          Reset to Defaults
        </Button>
      </div>
    </div>
  );
};
