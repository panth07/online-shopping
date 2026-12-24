import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, PackagePlus, XCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const InventoryTab: React.FC = () => {
  const { products, updateProduct } = useStore();
  const [filter, setFilter] = useState<'all' | 'in-stock' | 'low-stock' | 'out-of-stock'>(
    'all'
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const qty = p.stockCount ?? 0;
      if (filter === 'in-stock') return p.inStock && qty > 0;
      if (filter === 'low-stock') return p.inStock && qty > 0 && qty <= 5;
      if (filter === 'out-of-stock') return !p.inStock || qty === 0;
      return true;
    });
  }, [products, filter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
            Stock &amp; Availability
          </h3>
          <p className="text-xs text-[var(--color-ink-secondary)]">
            Out-of-stock items automatically disable Add to Bag and WhatsApp ordering on the storefront.
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1.5 rounded-full bg-[var(--color-bg-surface)] p-1 border border-[var(--color-border-subtle)] w-fit">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'in-stock', label: 'In Stock' },
              { id: 'low-stock', label: 'Low Stock (<=5)' },
              { id: 'out-of-stock', label: 'Out of Stock' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                filter === tab.id
                  ? 'bg-[var(--color-bg-dark)] text-white'
                  : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/70 font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Stock Units</th>
                <th className="py-3 px-4 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)] text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-10 text-center text-sm text-[var(--color-ink-secondary)]"
                  >
                    No inventory items match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const qty = product.stockCount ?? 0;
                  const isLow = product.inStock && qty > 0 && qty <= 5;
                  return (
                    <tr key={product.id} className="hover:bg-[var(--color-bg-canvas)]/50">
                      <td className="py-3.5 px-4">
                        <p className="font-display font-semibold text-[var(--color-ink-primary)]">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                          {product.sku} · {product.categoryLabel}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        {!product.inStock || qty === 0 ? (
                          <Badge tone="outline">
                            <XCircle className="h-3 w-3 text-[var(--color-accent)]" /> Out of Stock
                          </Badge>
                        ) : isLow ? (
                          <Badge tone="accent">
                            <AlertTriangle className="h-3 w-3" /> Low Stock
                          </Badge>
                        ) : (
                          <Badge tone="success">
                            <CheckCircle2 className="h-3 w-3" /> Available
                          </Badge>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <input
                          type="number"
                          min="0"
                          aria-label={`Stock count for ${product.name}`}
                          value={qty}
                          onChange={(e) => {
                            const nextQty = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            updateProduct(product.id, {
                              stockCount: nextQty,
                              inStock: nextQty > 0,
                            });
                          }}
                          className="h-9 w-24 rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-2.5 font-mono text-sm tabular-nums"
                        />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<PackagePlus className="h-3.5 w-3.5" />}
                            onClick={() =>
                              updateProduct(product.id, {
                                stockCount: qty + 10,
                                inStock: true,
                              })
                            }
                          >
                            +10 Restock
                          </Button>
                          <Button
                            variant={product.inStock ? 'secondary' : 'primary'}
                            size="sm"
                            onClick={() =>
                              updateProduct(product.id, {
                                inStock: !product.inStock,
                                stockCount:
                                  !product.inStock && qty === 0 ? 10 : qty,
                              })
                            }
                          >
                            {product.inStock ? 'Mark Unavailable' : 'Mark In Stock'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
