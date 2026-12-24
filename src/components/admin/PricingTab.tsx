import React, { useState } from 'react';
import { Percent, Tag, RotateCcw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types/store';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const PricingTab: React.FC = () => {
  const { products, updateProduct } = useStore();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const getDiscountPct = (product: Product): number => {
    if (!product.compareAtPrice || product.compareAtPrice <= product.price) {
      return 0;
    }
    return Math.round(
      ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
    );
  };

  const applyDiscount = (product: Product, pct: number) => {
    const baseOriginal =
      product.compareAtPrice && product.compareAtPrice > product.price
        ? product.compareAtPrice
        : product.price;
    const discountedPrice = Math.max(1, Math.round(baseOriginal * (1 - pct / 100)));

    updateProduct(product.id, {
      compareAtPrice: baseOriginal,
      price: discountedPrice,
      badge: pct >= 15 ? `Save ${pct}%` : product.badge,
    });
    setStatusMessage(`Applied ${pct}% discount to ${product.name} ($${discountedPrice}).`);
  };

  const clearDiscount = (product: Product) => {
    const restoredPrice = product.compareAtPrice ?? product.price;
    const shouldClearBadge =
      typeof product.badge === 'string' && product.badge.startsWith('Save');
    updateProduct(product.id, {
      price: restoredPrice,
      compareAtPrice: undefined,
      badge: shouldClearBadge ? undefined : product.badge,
    });
    setStatusMessage(`Cleared discount on ${product.name} ($${restoredPrice}).`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
            Pricing &amp; Discount Management
          </h3>
          <p className="text-xs text-[var(--color-ink-secondary)]">
            Adjust selling prices, set original compare-at prices, or apply quick percentage discounts.
          </p>
        </div>

        {statusMessage && (
          <Badge tone="success" dot>
            {statusMessage}
          </Badge>
        )}
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/70 font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Selling Price ($)</th>
                <th className="py-3 px-4">Original / Compare-At ($)</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4 text-right">Quick Discounts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)] text-sm">
              {products.map((product) => {
                const discountPct = getDiscountPct(product);
                return (
                  <tr key={product.id} className="hover:bg-[var(--color-bg-canvas)]/50">
                    <td className="py-3.5 px-4">
                      <p className="font-display font-semibold text-[var(--color-ink-primary)]">
                        {product.name}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                        {product.sku}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <input
                        type="number"
                        min="1"
                        aria-label={`Selling price for ${product.name}`}
                        value={product.price}
                        onChange={(e) => {
                          const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                          updateProduct(product.id, { price: val });
                        }}
                        className="h-9 w-24 rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-2.5 font-mono text-sm font-semibold tabular-nums"
                      />
                    </td>

                    <td className="py-3.5 px-4">
                      <input
                        type="number"
                        min="0"
                        aria-label={`Compare-at price for ${product.name}`}
                        value={product.compareAtPrice ?? ''}
                        placeholder="—"
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (!raw) {
                            updateProduct(product.id, { compareAtPrice: undefined });
                          } else {
                            updateProduct(product.id, {
                              compareAtPrice: Math.max(0, Math.round(Number(raw) || 0)),
                            });
                          }
                        }}
                        className="h-9 w-24 rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-2.5 font-mono text-sm tabular-nums"
                      />
                    </td>

                    <td className="py-3.5 px-4">
                      {discountPct > 0 ? (
                        <Badge tone="accent">
                          <Tag className="h-3 w-3" /> {discountPct}% OFF
                        </Badge>
                      ) : (
                        <span className="text-xs text-[var(--color-ink-muted)]">
                          Standard
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {[10, 15, 20].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => applyDiscount(product, pct)}
                            className="inline-flex items-center gap-0.5 rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-2.5 py-1 font-mono text-xs hover:bg-[var(--color-bg-dark)] hover:text-white transition-colors cursor-pointer"
                          >
                            <Percent className="h-3 w-3" />
                            {pct}
                          </button>
                        ))}
                        {discountPct > 0 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<RotateCcw className="h-3 w-3" />}
                            onClick={() => clearDiscount(product)}
                          >
                            Clear
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
