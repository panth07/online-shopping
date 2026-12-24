import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';
import { ProductCard } from '../ui/ProductCard';
import { Button } from '../ui/Button';
import { Product } from '../../types/store';

interface NewArrivalsSectionProps {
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

export const NewArrivalsSection: React.FC<NewArrivalsSectionProps> = ({
  products,
  onAddToBag,
  onQuickView,
}) => {
  return (
    <section
      id="new-arrivals"
      className="scroll-mt-20 py-14 sm:py-18 lg:py-22 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]"
    >
      <Container>
        <SectionHeader
          eyebrow="Just Released · Q4 Drop"
          title="New Arrivals"
          subtitle="Fresh from our industrial design studio — updated acoustics, lower latency, and refined tactile finishes."
          rightSlot={
            <a href="#featured">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                View All Drops
              </Button>
            </a>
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
