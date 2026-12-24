import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product } from '../../types/store';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProductFormModal } from './ProductFormModal';

export const ProductsTab: React.FC = () => {
  const { products, categories, updateProduct, deleteProduct } = useStore();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        categoryFilter === 'all' || p.category === categoryFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, query, categoryFilter]);

  const openAdd = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-[var(--color-ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products by name, ID, SKU..."
              aria-label="Search admin products"
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] pl-9 pr-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter products by category"
            className="h-10 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
          >
            <option value="all">All Categories ({products.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.productCount})
              </option>
            ))}
          </select>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={openAdd}
        >
          Add Product
        </Button>
      </div>

      {/* Product Table */}
      <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/70 font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4">Placement</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)] text-sm">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-sm text-[var(--color-ink-secondary)]"
                  >
                    No products matched your filter.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-[var(--color-bg-canvas)]/60 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.imageAlt}
                          className="h-12 w-12 rounded-[var(--radius-xs)] object-cover bg-[var(--color-bg-subtle)] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-[var(--color-ink-primary)] truncate">
                            {product.name}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                            {product.id} · {product.sku}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-[var(--color-ink-secondary)]">
                      {product.categoryLabel}
                    </td>

                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      <span className="font-semibold text-[var(--color-ink-primary)]">
                        ${product.price}
                      </span>
                      {product.compareAtPrice && (
                        <span className="ml-1.5 text-xs text-[var(--color-ink-muted)] line-through">
                          ${product.compareAtPrice}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(product.id, {
                            inStock: !product.inStock,
                            stockCount:
                              !product.inStock && (product.stockCount ?? 0) === 0
                                ? 10
                                : product.stockCount,
                          })
                        }
                        title="Click to toggle availability"
                        className="cursor-pointer"
                      >
                        <Badge tone={product.inStock ? 'success' : 'outline'}>
                          {product.inStock
                            ? `In Stock (${product.stockCount ?? 10})`
                            : 'Out of Stock'}
                        </Badge>
                      </button>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {product.sections.length === 0 ? (
                          <span className="text-xs text-[var(--color-ink-muted)]">
                            Catalog only
                          </span>
                        ) : (
                          product.sections.map((sec) => (
                            <span
                              key={sec}
                              className="rounded bg-[var(--color-bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-ink-secondary)]"
                            >
                              {sec}
                            </span>
                          ))
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {confirmDeleteId === product.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(product.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-[var(--radius-xs)] bg-[var(--color-accent)] px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] px-2 py-1 text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)] hover:border-[var(--color-ink-primary)] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-ink-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal
        isOpen={modalOpen}
        editingProduct={editingProduct}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};
