import React, { useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AppPage } from '../../utils/routes';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { PageHero } from './PageHero';

interface FaqPageProps {
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

type FaqCategory = 'All' | 'WhatsApp Ordering' | 'Shipping & Returns' | 'Hardware & Specs';

export const FaqPage: React.FC<FaqPageProps> = ({ onNavigate }) => {
  const { whatsappSettings } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FaqCategory>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = useMemo(
    () => [
      {
        category: 'WhatsApp Ordering' as const,
        q: 'Does opening WhatsApp immediately confirm my order?',
        a: `No. Submitting the WhatsApp order form records an inquiry reference (INQ-...) and opens WhatsApp with your pre-filled items, variations, total, and contact details. Actual order confirmation occurs only after ${whatsappSettings.businessName} verifies availability and replies directly in WhatsApp.`,
      },
      {
        category: 'WhatsApp Ordering' as const,
        q: 'Can I order multiple products or different variations in one WhatsApp inquiry?',
        a: 'Yes. Add each product and finish/edition to your Shopping Bag, open the Bag drawer, and click "Order Bag on WhatsApp". All line items, quantities, and the combined total are formatted automatically into one inquiry.',
      },
      {
        category: 'WhatsApp Ordering' as const,
        q: 'Do I have to enter a delivery address if I want Studio Pickup?',
        a: `No. Choose "Studio Pickup" inside the WhatsApp order form to skip street address fields and pick up directly at ${whatsappSettings.pickupLocation} once confirmed.`,
      },
      {
        category: 'Shipping & Returns' as const,
        q: 'How much does shipping cost and when is express shipping free?',
        a: `Orders of $${whatsappSettings.freeShippingThreshold} or more qualify for complimentary express courier shipping ($0). Orders below $${whatsappSettings.freeShippingThreshold} ship at a flat $${whatsappSettings.standardShippingFee} standard rate, and Studio Pickup is always free.`,
      },
      {
        category: 'Shipping & Returns' as const,
        q: 'What is your return policy and trial window?',
        a: 'Every Kadence instrument includes a 30-day desk trial. If an item does not fit your studio workflow, you can request a return or exchange within 30 days of delivery as long as hardware and packaging are in clean condition.',
      },
      {
        category: 'Hardware & Specs' as const,
        q: 'Are switches and ear cushions replaceable on Kadence hardware?',
        a: 'Yes. The Tactile 87 Mechanical features standard 5-pin hot-swappable sockets compatible with MX-style switches, and K-01 Studio ANC memory-foam ear cushions attach magnetically for quick replacement.',
      },
      {
        category: 'Hardware & Specs' as const,
        q: 'What warranty covers audio gear, keyboards, and everyday carry?',
        a: 'All Kadence electronics, acoustic drivers, mechanical PCBs, and weatherproof carry seams are covered by a direct 2-year hardware warranty against manufacturing or functional defects.',
      },
      {
        category: 'Hardware & Specs' as const,
        q: 'Can K-01 Studio ANC play lossless audio over USB-C while charging?',
        a: 'Yes. Connect via the bundled braided USB-C cable for 24-bit/96kHz lossless DAC playback with simultaneous trickle charging and zero wireless latency.',
      },
    ],
    [whatsappSettings]
  );

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      const catMatch = category === 'All' || item.category === category;
      const textMatch =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [faqs, category, search]);

  return (
    <div className="bg-[var(--color-bg-canvas)]">
      <PageHero
        eyebrow="Help & Documentation"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about WhatsApp order inquiries, shipping thresholds, hardware specs, and our 2-year studio warranty."
        breadcrumbLabel="FAQ"
        metaPill={`${faqs.length} Answers`}
        onNavigateHome={() => onNavigate('home')}
      />

      <Container className="py-12 sm:py-16 max-w-4xl">
        {/* Search & Category Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[var(--color-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions about WhatsApp orders, shipping, warranty..."
              aria-label="Search FAQ"
              className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] pl-10 pr-4 text-sm focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>

          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl sm:rounded-full bg-[var(--color-bg-surface)] p-1.5 sm:p-1 border border-[var(--color-border-subtle)] w-fit">
            {(
              [
                'All',
                'WhatsApp Ordering',
                'Shipping & Returns',
                'Hardware & Specs',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setOpenIndex(0);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  category === cat
                    ? 'bg-[var(--color-bg-dark)] text-white'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion List */}
        {filteredFaqs.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] py-12 text-center">
            <p className="font-display text-base font-semibold">
              No FAQ entries matched &ldquo;{search}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
              }}
              className="mt-2 text-xs font-medium text-[var(--color-accent)] underline underline-offset-4 cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFaqs.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[var(--color-bg-canvas)]/50 transition-colors cursor-pointer"
                  >
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--color-accent)] mb-1">
                        {item.category}
                      </span>
                      <span className="font-display text-base font-semibold text-[var(--color-ink-primary)]">
                        {item.q}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-[var(--color-ink-muted)] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-sm text-[var(--color-ink-secondary)] leading-relaxed border-t border-[var(--color-border-subtle)]/60">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Still Need Help */}
        <div className="mt-12 rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
              Still have a question?
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
              Reach our Seattle studio desk or check our Shipping &amp; Return Policy.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" onClick={() => onNavigate('contact')}>
              Contact Support
            </Button>
            <Button variant="outline" onClick={() => onNavigate('shipping')}>
              Shipping Policy
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
};
