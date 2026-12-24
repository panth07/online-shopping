import React, { useState } from 'react';
import { Eye, Heart, Plus, Check } from 'lucide-react';
import { Product } from '../../types/store';
import { Badge, BadgeTone } from './Badge';
import { RatingStars } from './RatingStars';

interface ProductCardProps {
  product: Product;
  onAddToBag?: (
    product: Product,
    colorName: string,
    variantName?: string,
    unitPrice?: number,
    quantity?: number
  ) => void;
  onQuickView?: (product: Product) => void;
  rankIndex?: number;
}

const badgeToneMap: Record<NonNullable<Product['badge']>, BadgeTone> = {
  Featured: 'dark',
  New: 'success',
  'Best Seller': 'accent',
  Limited: 'outline',
  'Save 15%': 'accent',
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToBag,
  onQuickView,
  rankIndex,
}) => {
  const [selectedSwatchIndex, setSelectedSwatchIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const selectedSwatch = product.swatches[selectedSwatchIndex] ?? product.swatches[0];
  const defaultVariant = product.variantGroup?.options[0];
  const defaultUnitPrice = product.price + (defaultVariant?.priceDelta ?? 0);
  const isAvailable = product.inStock && (product.stockCount ?? 1) > 0;

  const handleAdd = () => {
    if (!isAvailable) return;
    onAddToBag?.(
      product,
      selectedSwatch?.name ?? 'Default',
      defaultVariant?.name,
      defaultUnitPrice,
      1
    );
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-[var(--radius-md)] overflow-hidden transition-all duration-300 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]">
      {/* Product Media Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-bg-subtle)]">
        <img
          src={product.image}
          alt={product.imageAlt}
          loading="lazy"
          decoding="async"
          onClick={() => onQuickView?.(product)}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04] cursor-pointer"
        />

        {/* Subtle warm vignette */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent opacity-60"
          aria-hidden="true"
        />

        {/* Top Left Badge / Rank */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {typeof rankIndex === 'number' && (
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-bg-dark)] px-2 font-mono text-[11px] font-semibold text-[var(--color-ink-inverse)] tabular-nums">
              #{rankIndex}
            </span>
          )}
          {!isAvailable ? (
            <Badge tone="outline" className="bg-white/92">
              Out of Stock
            </Badge>
          ) : (
            product.badge && (
              <Badge
                tone={
                  badgeToneMap[product.badge] ??
                  (product.badge.startsWith('Save') ? 'accent' : 'neutral')
                }
              >
                {product.badge}
              </Badge>
            )
          )}
        </div>

        {/* Top Right Wishlist */}
        <button
          type="button"
          onClick={() => setIsWishlisted((prev) => !prev)}
          aria-label={isWishlisted ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm border border-[var(--color-border-subtle)] text-[var(--color-ink-primary)] transition-all hover:bg-white hover:scale-105 cursor-pointer"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : ''
            }`}
          />
        </button>

        {/* Bottom Floating Quick View Button (desktop hover + accessible) */}
        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-sm px-3 py-1.5 text-xs font-medium text-[var(--color-ink-primary)] border border-[var(--color-border-subtle)] shadow-sm opacity-95 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-200 hover:bg-white cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Details &amp; Order</span>
          </button>
        )}
      </div>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Spec & Category Row */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--color-ink-muted)] truncate">
            {product.categoryLabel}
          </span>
          <span className="font-mono text-[11px] font-medium text-[var(--color-accent)] bg-[var(--color-accent-soft)] px-2 py-0.5 rounded-[var(--radius-xs)] whitespace-nowrap">
            {product.specTag}
          </span>
        </div>

        {/* Title & Subtitle */}
        <h3 className="font-display text-base sm:text-[17px] font-semibold text-[var(--color-ink-primary)] leading-snug group-hover:text-[var(--color-accent)] transition-colors">
          <button
            type="button"
            onClick={() => onQuickView?.(product)}
            className="text-left cursor-pointer hover:underline decoration-[var(--color-accent)] underline-offset-4"
          >
            {product.name}
          </button>
        </h3>
        <p className="mt-1 text-xs sm:text-[13px] text-[var(--color-ink-secondary)] line-clamp-1">
          {product.subtitle}
        </p>

        {/* Rating */}
        <div className="mt-3">
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
        </div>

        {/* Swatches + Finish Name */}
        {product.swatches.length > 0 && (
          <div className="mt-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" role="group" aria-label="Finish options">
              {product.swatches.map((swatch, idx) => {
                const active = idx === selectedSwatchIndex;
                return (
                  <button
                    key={swatch.name}
                    type="button"
                    onClick={() => setSelectedSwatchIndex(idx)}
                    title={swatch.name}
                    aria-label={`Select ${swatch.name} finish`}
                    aria-pressed={active}
                    className={`h-5 w-5 rounded-full border transition-all cursor-pointer flex items-center justify-center ${
                      active
                        ? 'ring-2 ring-[var(--color-ink-primary)] ring-offset-1 border-white'
                        : 'border-[var(--color-border-strong)] hover:scale-110'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>
            <span className="text-[11px] text-[var(--color-ink-muted)] truncate">
              {selectedSwatch?.name}
            </span>
          </div>
        )}

        {/* Footer Price + Add CTA */}
        <div className="mt-auto pt-4 border-t border-[var(--color-border-subtle)]/80 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-base sm:text-[17px] font-semibold text-[var(--color-ink-primary)] tabular-nums">
              ${product.price}
            </span>
            {product.compareAtPrice && (
              <span className="font-mono text-xs text-[var(--color-ink-muted)] line-through tabular-nums">
                ${product.compareAtPrice}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[var(--radius-sm)] text-xs font-medium transition-all duration-200 ${
              !isAvailable
                ? 'bg-[var(--color-bg-subtle)] text-[var(--color-ink-muted)] border border-[var(--color-border-subtle)] cursor-not-allowed'
                : justAdded
                  ? 'bg-[var(--color-success)] text-white cursor-pointer'
                  : 'bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] hover:bg-[var(--color-accent)] cursor-pointer'
            }`}
          >
            {!isAvailable ? (
              <span>Out of Stock</span>
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
