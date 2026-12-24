import React, { useEffect, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { OrderInquiryItem, Product } from '../../types/store';
import { Badge } from './Badge';
import { Button } from './Button';
import { ProductReviewsPanel } from './ProductReviewsPanel';
import { RatingStars } from './RatingStars';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WhatsAppOrderPanel } from './WhatsAppOrderPanel';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (
    product: Product,
    colorName: string,
    variantName?: string,
    unitPrice?: number,
    quantity?: number
  ) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToBag,
}) => {
  const [swatchIdx, setSwatchIdx] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [mode, setMode] = useState<'details' | 'reviews' | 'whatsapp'>('details');

  useEffect(() => {
    setSwatchIdx(0);
    setVariantIdx(0);
    setQuantity(1);
    setAdded(false);
    setMode('details');
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeSwatch = product.swatches[swatchIdx] ?? product.swatches[0];
  const activeVariant = product.variantGroup?.options[variantIdx];
  const unitPrice = product.price + (activeVariant?.priceDelta ?? 0);
  const totalPrice = unitPrice * quantity;
  const stockCount = product.stockCount ?? (product.inStock ? 15 : 0);
  const isAvailable = product.inStock && stockCount > 0;

  const inquiryItem: OrderInquiryItem = {
    productId: product.id,
    sku: product.sku,
    name: product.name,
    selectedColor: activeSwatch?.name ?? 'Standard',
    variantLabel: product.variantGroup?.label,
    selectedVariant: activeVariant?.name,
    unitPrice,
    quantity,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} product details`}
    >
      <div
        className="fixed inset-0 bg-[#181715]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto md:overflow-hidden rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] shadow-[var(--shadow-lg)] grid grid-cols-1 md:grid-cols-12 animate-fade-slide-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/92 border border-[var(--color-border-subtle)] text-[var(--color-ink-primary)] hover:bg-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image Column */}
        <div className="md:col-span-5 bg-[var(--color-bg-subtle)] aspect-[4/3] md:aspect-auto md:min-h-[460px] relative">
          <img
            src={product.image}
            alt={product.imageAlt}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] bg-[#181715]/78 backdrop-blur-md px-3 py-2 text-white text-[11px] font-mono">
            <span>ID: {product.id}</span>
            <span>SKU: {product.sku}</span>
          </div>
        </div>

        {/* Right Details / Reviews / WhatsApp Order Column */}
        <div className="md:col-span-7 p-5 sm:p-7 md:max-h-[90vh] md:overflow-y-auto flex flex-col justify-between">
          {mode === 'whatsapp' ? (
            <WhatsAppOrderPanel
              items={[inquiryItem]}
              onBack={() => setMode('details')}
              backLabel="Back to Product Details"
            />
          ) : (
            <>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3 pr-8">
                  <Badge tone="accent">{product.specTag}</Badge>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    {product.categoryLabel}
                  </span>
                </div>

                {/* Details vs Reviews Mode Tabs */}
                <div
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--color-bg-subtle)] p-1 border border-[var(--color-border-subtle)] mb-4"
                  role="tablist"
                  aria-label="Product modal views"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'details'}
                    onClick={() => setMode('details')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      mode === 'details'
                        ? 'bg-[var(--color-bg-dark)] text-white'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
                    }`}
                  >
                    Overview &amp; Order
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'reviews'}
                    onClick={() => setMode('reviews')}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      mode === 'reviews'
                        ? 'bg-[var(--color-bg-dark)] text-white'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
                    }`}
                  >
                    Reviews ({product.reviewCount})
                  </button>
                </div>

                {mode === 'reviews' ? (
                  <ProductReviewsPanel product={product} />
                ) : (
                  <>

                <h3 className="font-display text-2xl sm:text-[26px] font-semibold text-[var(--color-ink-primary)] leading-tight">
                  {product.name}
                </h3>
                <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                  {product.subtitle}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <RatingStars
                    rating={product.rating}
                    reviewCount={product.reviewCount}
                  />
                  {!isAvailable ? (
                    <span className="font-mono text-[11px] text-[var(--color-accent)] bg-[var(--color-accent-soft)] px-2.5 py-0.5 rounded-full">
                      Out of Stock
                    </span>
                  ) : stockCount <= 5 ? (
                    <span className="font-mono text-[11px] text-[var(--color-warning)] bg-[var(--color-warning-soft)] px-2.5 py-0.5 rounded-full">
                      Low Stock · {stockCount} left
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-[var(--color-success)] bg-[var(--color-success-soft)] px-2.5 py-0.5 rounded-full">
                      In Stock ({stockCount}) · Ships Today
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-semibold text-[var(--color-ink-primary)] tabular-nums">
                    ${unitPrice}
                  </span>
                  {product.compareAtPrice && (
                    <span className="font-mono text-sm text-[var(--color-ink-muted)] line-through tabular-nums">
                      ${product.compareAtPrice + (activeVariant?.priceDelta ?? 0)}
                    </span>
                  )}
                  <span className="text-xs text-[var(--color-ink-muted)]">
                    per unit
                  </span>
                </div>

                <p className="mt-3.5 text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                  {product.description}
                </p>

                {/* Color Swatches */}
                {product.swatches.length > 0 && (
                  <div className="mt-5">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)] mb-2">
                      Finish —{' '}
                      <span className="text-[var(--color-ink-primary)]">
                        {activeSwatch?.name}
                      </span>
                    </p>
                    <div className="flex items-center gap-2">
                      {product.swatches.map((swatch, idx) => (
                        <button
                          key={swatch.name}
                          type="button"
                          onClick={() => setSwatchIdx(idx)}
                          aria-label={`Select ${swatch.name}`}
                          aria-pressed={idx === swatchIdx}
                          className={`h-7 w-7 rounded-full border cursor-pointer transition-transform ${
                            idx === swatchIdx
                              ? 'ring-2 ring-[var(--color-ink-primary)] ring-offset-2 border-white'
                              : 'border-[var(--color-border-strong)] hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Secondary Variant Options */}
                {product.variantGroup && (
                  <div className="mt-4">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)] mb-2">
                      {product.variantGroup.label}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {product.variantGroup.options.map((opt, idx) => {
                        const selected = idx === variantIdx;
                        return (
                          <button
                            key={opt.name}
                            type="button"
                            onClick={() => setVariantIdx(idx)}
                            aria-pressed={selected}
                            className={`px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium border transition-all cursor-pointer ${
                              selected
                                ? 'bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] border-[var(--color-bg-dark)]'
                                : 'bg-[var(--color-bg-surface)] text-[var(--color-ink-primary)] border-[var(--color-border-strong)] hover:border-[var(--color-ink-primary)]'
                            }`}
                          >
                            {opt.name}
                            {opt.priceDelta && opt.priceDelta > 0
                              ? ` (+$${opt.priceDelta})`
                              : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity & Total Price Calculation */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-3.5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                      Quantity
                    </p>
                    <div className="mt-1 inline-flex items-center rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease product quantity"
                        className="h-8 w-8 inline-flex items-center justify-center hover:bg-[var(--color-bg-subtle)] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span
                        data-testid="detail-quantity"
                        className="w-9 text-center font-mono text-sm font-semibold tabular-nums"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                        aria-label="Increase product quantity"
                        className="h-8 w-8 inline-flex items-center justify-center hover:bg-[var(--color-bg-subtle)] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                      Calculated Total
                    </p>
                    <p
                      data-testid="detail-total-price"
                      className="mt-0.5 font-mono text-xl font-bold text-[var(--color-ink-primary)] tabular-nums"
                    >
                      ${totalPrice}
                    </p>
                  </div>
                </div>
                  </>
                )}
              </div>

              {/* Action Buttons (visible on Overview & Order tab) */}
              {mode === 'details' && (
                <div className="mt-6 pt-5 border-t border-[var(--color-border-subtle)] space-y-2.5">
                  <Button
                    variant="whatsapp"
                    fullWidth
                    size="lg"
                    disabled={!isAvailable}
                    leftIcon={<WhatsAppIcon className="h-4 w-4" />}
                    onClick={() => setMode('whatsapp')}
                  >
                    {isAvailable
                      ? `Order on WhatsApp — $${totalPrice}`
                      : 'Currently Out of Stock'}
                  </Button>

                  <Button
                    variant={added ? 'accent' : 'outline'}
                    fullWidth
                    size="md"
                    disabled={!isAvailable}
                    leftIcon={
                      added ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <ShoppingBag className="h-4 w-4" />
                      )
                    }
                    onClick={() => {
                      if (!isAvailable) return;
                      onAddToBag(
                        product,
                        activeSwatch?.name ?? 'Default',
                        activeVariant?.name,
                        unitPrice,
                        quantity
                      );
                      setAdded(true);
                    }}
                  >
                    {!isAvailable
                      ? 'Unavailable for Bag'
                      : added
                        ? `Added ${quantity} to Bag`
                        : `Add to Bag — $${totalPrice}`}
                  </Button>

                  <div className="flex items-center justify-between text-xs text-[var(--color-ink-secondary)] pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                      Express Dispatch
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                      2-Year Warranty
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
