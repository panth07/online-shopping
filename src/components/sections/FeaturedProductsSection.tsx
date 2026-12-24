import React from 'react';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';
import { ProductCard } from '../ui/ProductCard';
import { CategoryItem, Product, ProductCategoryId } from '../../types/store';

interface FeaturedProductsSectionProps {
  products: Product[];
  allProducts?: Product[];
  categories: CategoryItem[];
  activeCategory: ProductCategoryId | 'all';
  onChangeCategory: (category: ProductCategoryId | 'all') => void;
  onAddToBag: (
    product: Product,
    colorName: string,
    variantName?: string,
    unitPrice?: number,
    quantity?: number
  ) => void;
  onQuickView: (product: Product) => void;
}

export const FeaturedProductsSection: React.FC<FeaturedProductsSectionProps> = ({
  products,
  allProducts,
  categories,
  activeCategory,
  onChangeCategory,
  onAddToBag,
  onQuickView,
}) => {
  const sourcePool = activeCategory === 'all' ? products : allProducts ?? products;
  const filteredProducts =
    activeCategory === 'all'
      ? products
      : sourcePool.filter((p) => p.category === activeCategory);

  const filterTabs: Array<{ id: ProductCategoryId | 'all'; label: string }> = [
    { id: 'all', label: 'All Featured' },
    ...categories.map((cat) => ({ id: cat.id, label: cat.name })),
  ];

  return (
    <section
      id="featured"
      className="scroll-mt-20 py-14 sm:py-18 lg:py-22 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/45"
    >
      <Container>
        <SectionHeader
          eyebrow="Featured Hardware"
          title="Signature Studio Instruments"
          subtitle="Our highest-specification releases crafted for tactile response, acoustic clarity, and durable daily utility."
          rightSlot={
            <div
              className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl sm:rounded-full bg-[var(--color-bg-surface)] p-1.5 sm:p-1 border border-[var(--color-border-subtle)] w-fit max-w-full"
              role="tablist"
              aria-label="Filter featured products"
            >
              {filterTabs.map((tab) => {
                const active = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeCategory(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] shadow-xs'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          }
        />

        {filteredProducts.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] py-12 text-center">
            <p className="font-display text-base font-semibold text-[var(--color-ink-primary)]">
              No products in this category yet
            </p>
            <button
              type="button"
              onClick={() => onChangeCategory('all')}
              className="mt-3 text-xs font-medium text-[var(--color-accent)] underline underline-offset-4 cursor-pointer"
            >
              Show All Featured Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToBag={onAddToBag}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
};
