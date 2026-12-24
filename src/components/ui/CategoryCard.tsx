import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CategoryItem, ProductCategoryId } from '../../types/store';

interface CategoryCardProps {
  category: CategoryItem;
  onSelectCategory?: (id: ProductCategoryId) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  onSelectCategory,
}) => {
  return (
    <a
      href="#featured"
      onClick={() => onSelectCategory?.(category.id)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] transition-all duration-300 hover:border-[var(--color-ink-primary)]/40 hover:shadow-[var(--shadow-md)]"
    >
      <div className="relative aspect-[5/4] w-full overflow-hidden bg-[var(--color-bg-subtle)]">
        <img
          src={category.image}
          alt={category.imageAlt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent"
          aria-hidden="true"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-[var(--color-ink-primary)]">
          {category.productCount} Products
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold text-[var(--color-ink-primary)] group-hover:text-[var(--color-accent)] transition-colors truncate">
            {category.name}
          </h3>
          <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)] truncate">
            {category.tagline}
          </p>
        </div>

        <span
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)] transition-all duration-200 group-hover:bg-[var(--color-bg-dark)] group-hover:text-[var(--color-ink-inverse)] group-hover:border-transparent"
          aria-hidden="true"
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </a>
  );
};
