import React from 'react';
import { RotateCcw, ShieldCheck, Store, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AppPage } from '../../utils/routes';
import { PolicyLayout, PolicySection } from './PolicyLayout';

interface ShippingPolicyPageProps {
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

export const ShippingPolicyPage: React.FC<ShippingPolicyPageProps> = ({
  onNavigate,
}) => {
  const { whatsappSettings } = useStore();

  const sections: PolicySection[] = [
    {
      id: 'dispatch-and-rates',
      title: 'Shipping Rates & Free Express Threshold',
      paragraphs: [
        `Once ${whatsappSettings.businessName} confirms your order inquiry and payment on WhatsApp, in-stock hardware ships within 1–2 business days from our Seattle fulfillment studio.`,
      ],
      bullets: [
        `Orders $${whatsappSettings.freeShippingThreshold} and above: Complimentary Express Courier ($0).`,
        `Orders below $${whatsappSettings.freeShippingThreshold}: Flat $${whatsappSettings.standardShippingFee} Standard Tracked Shipping.`,
        'Transit Estimates: 2–4 business days domestic US; 5–9 business days international.',
      ],
    },
    {
      id: 'studio-pickup',
      title: 'Seattle Studio Pickup',
      paragraphs: [
        `Local customers may select "Studio Pickup ($0)" during WhatsApp inquiry checkout. Once our team confirms your hardware is packed, collect your order at ${whatsappSettings.pickupLocation} during Mon–Fri, 9:00 AM – 6:00 PM PT.`,
      ],
    },
    {
      id: '30-day-returns',
      title: '30-Day Desk Trial & Returns',
      paragraphs: [
        'We want your audio gear, desk tools, and everyday carry to integrate naturally into your daily workflow. You may request a return or exchange within 30 days of delivery.',
      ],
      bullets: [
        'Returned products must be undamaged and include original cables, keycaps, accessories, and packaging.',
        'If an item arrives damaged or defective, Kadence covers return courier shipping in full.',
      ],
    },
    {
      id: 'refunds-and-exchanges',
      title: 'Exchanges & Refund Processing',
      paragraphs: [
        'Once a returned item passes studio inspection (typically within 2 business days of receipt), exchanges ship immediately or refunds are issued back to your original payment method within 3–5 business days.',
      ],
    },
    {
      id: 'how-to-start',
      title: 'How to Start a Return or Exchange',
      paragraphs: [
        `To initiate a return or warranty exchange, reply directly to your confirmed WhatsApp thread or email hello@kadencegear.com with your Inquiry Reference (INQ-...) and reason for return.`,
      ],
    },
  ];

  const summaryHighlights = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 flex items-start gap-3">
        <Truck className="h-5 w-5 text-[var(--color-accent)] shrink-0 mt-0.5" />
        <div>
          <p className="font-display text-sm font-semibold">
            Free Over ${whatsappSettings.freeShippingThreshold}
          </p>
          <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
            ${whatsappSettings.standardShippingFee} flat rate under ${whatsappSettings.freeShippingThreshold}
          </p>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 flex items-start gap-3">
        <Store className="h-5 w-5 text-[var(--color-accent)] shrink-0 mt-0.5" />
        <div>
          <p className="font-display text-sm font-semibold">Free Studio Pickup</p>
          <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
            Ready in Seattle once confirmed
          </p>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 flex items-start gap-3">
        <RotateCcw className="h-5 w-5 text-[var(--color-accent)] shrink-0 mt-0.5" />
        <div>
          <p className="font-display text-sm font-semibold">30-Day Desk Trial</p>
          <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
            Hassle-free returns &amp; exchanges
          </p>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-[var(--color-accent)] shrink-0 mt-0.5" />
        <div>
          <p className="font-display text-sm font-semibold">2-Year Warranty</p>
          <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
            Direct repair or hardware swap
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <PolicyLayout
      eyebrow="Fulfillment & Care"
      title="Shipping & Return Policy"
      subtitle="Transparent courier rates, Seattle studio pickup, 30-day returns, and direct hardware warranty coverage."
      breadcrumbLabel="Shipping & Returns"
      lastUpdated="December 2026"
      sections={sections}
      topCallout={summaryHighlights}
      onNavigateHome={() => onNavigate('home')}
    />
  );
};
