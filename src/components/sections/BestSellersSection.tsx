import React from 'react';
import { Award } from 'lucide-react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';
import { ProductCard } from '../ui/ProductCard';
import { Product } from '../../types/store';

interface BestSellersSectionProps {
  products: Product[];
  onAddToBag: (
    product: Product,
    colorName: string,
    variantName?: string,
    unitPrice?: number,
    quantity?: number
  ) => void;
  onQuickView: (product: Product) => void;
}

export const BestSellersSection: React.FC<BestSellersSectionProps> = ({
  products,
  onAddToBag,
  onQuickView,
}) => {
  return (
    <section
      id="best-sellers"
      className="scroll-mt-20 py-14 sm:py-18 lg:py-22 bg-[var(--color-bg-canvas)]"
    >
      <Container>
        <SectionHeader
          eyebrow="Community Favorites"
          title="Best-Selling Products"
          subtitle="Most-loved essentials verified across thousands of creative desks and daily commutes."
          rightSlot={
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--color-ink-secondary)]">
              <Award className="h-4 w-4 text-[var(--color-accent)]" />
              <span>4.9 / 5 Average Rating</span>
            </span>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              rankIndex={index + 1}
              onAddToBag={onAddToBag}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </Container>
    </section>
  );
};
