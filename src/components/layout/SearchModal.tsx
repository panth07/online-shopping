import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { Product } from '../../types/store';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const POPULAR_QUERIES = ['Headphones', 'Keyboard', 'Backpack', 'Earbuds', 'Speaker', 'Mouse'];

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKey);
      return () => window.removeEventListener('keydown', handleKey);
    } else {
      setQuery('');
    }
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.specTag.toLowerCase().includes(q)
    );
  }, [products, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Kadence catalog"
    >
      <div
        className="fixed inset-0 bg-[#181715]/55 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] shadow-[var(--shadow-lg)] overflow-hidden animate-fade-slide-up">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 sm:px-5 h-14 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
          <Search className="h-5 w-5 text-[var(--color-ink-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search headphones, mechanical keyboards, carry packs..."
            className="w-full bg-transparent text-sm sm:text-base text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--color-bg-subtle)] text-[var(--color-ink-secondary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Popular Tags */}
        <div className="px-4 sm:px-5 py-3 border-b border-[var(--color-border-subtle)] flex flex-wrap items-center gap-2 bg-[var(--color-bg-subtle)]/50">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)] mr-1">
            Popular:
          </span>
          {POPULAR_QUERIES.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setQuery(tag)}
              className="rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] px-2.5 py-1 text-xs text-[var(--color-ink-secondary)] hover:border-[var(--color-ink-primary)] hover:text-[var(--color-ink-primary)] transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-3 sm:p-4">
          <p className="px-2 pb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
            {query.trim() ? `${results.length} matching items` : 'Suggested Essentials'}
          </p>

          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[var(--color-ink-primary)]">
                No products matched "{query}"
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                Try searching for Audio, Keyboard, Backpack, or Earbuds.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-border-subtle)]/70">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProduct(item);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3.5 p-2.5 rounded-[var(--radius-sm)] hover:bg-[var(--color-bg-subtle)] transition-colors text-left cursor-pointer group"
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className="h-14 w-14 rounded-[var(--radius-xs)] object-cover bg-[var(--color-bg-subtle)] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[var(--color-ink-primary)] group-hover:text-[var(--color-accent)] truncate">
                          {item.name}
                        </span>
                        <span className="hidden sm:inline font-mono text-[10px] text-[var(--color-ink-muted)]">
                          {item.specTag}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-ink-secondary)] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-sm font-semibold text-[var(--color-ink-primary)] tabular-nums">
                        ${item.price}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--color-ink-muted)] group-hover:text-[var(--color-ink-primary)]" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
