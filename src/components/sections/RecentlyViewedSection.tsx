import React from 'react';
import { History, Trash2 } from 'lucide-react';
import { Product } from '../../types/store';
import { Container } from '../ui/Container';
import { ProductCard } from '../ui/ProductCard';
import { SectionHeader } from '../ui/SectionHeader';

interface RecentlyViewedSectionProps {
  products: Product[];
  onAddToBag: (
    product: Product,
    colorName: string,
    variantName?: string,
    unitPrice?: number,
    quantity?: number
  ) => void;
  onQuickView: (product: Product) => void;
  onClearHistory: () => void;
}

export const RecentlyViewedSection: React.FC<RecentlyViewedSectionProps> = ({
  products,
  onAddToBag,
  onQuickView,
  onClearHistory,
}) => {
  if (products.length === 0) return null;

  return (
    <section
      id="recently-viewed"
      aria-label="Recently viewed products"
      className="py-12 sm:py-16 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]"
    >
      <Container>
        <SectionHeader
          eyebrow="Continue Exploring"
          title="Recently Viewed"
          subtitle="Quickly jump back to instruments you inspected earlier."
          rightSlot={
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)] transition-colors cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              <span>Clear History</span>
              <Trash2 className="h-3 w-3 ml-0.5 text-[var(--color-ink-muted)]" />
            </button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToBag={onAddToBag}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </Container>
    </section>
  );
};
