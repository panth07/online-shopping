import React from 'react';
import { CheckCircle2, Quote } from 'lucide-react';
import { Product } from '../../types/store';
import { Container } from '../ui/Container';
import { RatingStars } from '../ui/RatingStars';
import { SectionHeader } from '../ui/SectionHeader';

interface TestimonialsSectionProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
}

const TESTIMONIALS = [
  {
    id: 'test-1',
    quote:
      'The neutral planar tuning on the K-01 lets me mix for six hours straight with zero ear fatigue, and the ANC blocks studio HVAC hum completely.',
    author: 'Daniel Cho',
    role: 'Mastering Engineer · Portland',
    initials: 'DC',
    rating: 5,
    productId: 'k01-headphones',
    productName: 'K-01 Studio ANC',
  },
  {
    id: 'test-2',
    quote:
      'Tactile 87 feels solid on oak or felt. Zero metallic ping, clean QMK remapping, and ordering via WhatsApp with custom Silent Olive switches was effortless.',
    author: 'Marcus Vance',
    role: 'Staff Systems Engineer · Seattle',
    initials: 'MV',
    rating: 5,
    productId: 'tkl87-keyboard',
    productName: 'Tactile 87 Mechanical',
  },
  {
    id: 'test-3',
    quote:
      'Carried the Transit 20L through a week of downpours in Vancouver. My 16-inch laptop and earbuds stayed bone dry inside the ballistic nylon vault.',
    author: 'Elena Rostova',
    role: 'Industrial Designer · Vancouver',
    initials: 'ER',
    rating: 5,
    productId: 'transit-pack-20l',
    productName: 'Transit 20L Tech Pack',
  },
];

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  products,
  onInspectProduct,
}) => {
  return (
    <section
      id="testimonials"
      aria-label="Customer testimonials"
      className="py-14 sm:py-18 lg:py-22 border-t border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/50"
    >
      <Container>
        <SectionHeader
          eyebrow="Verified Studios"
          title="Trusted on Daily Desks &amp; Flights"
          subtitle="Real feedback from audio engineers, developers, and industrial designers running Kadence hardware every day."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => {
            const matchedProduct = products.find((p) => p.id === item.productId);
            return (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 shadow-[var(--shadow-xs)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <RatingStars rating={item.rating} />
                    <Quote
                      className="h-5 w-5 text-[var(--color-accent)]/45"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm sm:text-[15px] text-[var(--color-ink-primary)] leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <footer className="mt-6 pt-4 border-t border-[var(--color-border-subtle)]/80 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-bg-dark)] text-white font-mono text-xs font-semibold shrink-0">
                      {item.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-[var(--color-ink-primary)] truncate">
                        {item.author}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)] truncate">
                        {item.role}
                      </p>
                    </div>
                  </div>

                  {matchedProduct && (
                    <button
                      type="button"
                      onClick={() => onInspectProduct(matchedProduct)}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--color-success)] bg-[var(--color-success-soft)] px-2.5 py-1 rounded-full hover:opacity-85 transition-opacity cursor-pointer"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Verified Buyer · {item.productName}</span>
                    </button>
                  )}
                </footer>
              </blockquote>
            );
          })}
        </div>
      </Container>
    </section>
  );
};
