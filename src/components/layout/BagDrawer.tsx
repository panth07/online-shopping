import React, { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CartItem, OrderInquiryItem } from '../../types/store';
import { Button } from '../ui/Button';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { WhatsAppOrderPanel } from '../ui/WhatsAppOrderPanel';

interface BagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (
    productId: string,
    color: string,
    variant: string | undefined,
    delta: number
  ) => void;
  onRemoveItem: (
    productId: string,
    color: string,
    variant: string | undefined
  ) => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
}) => {
  const { whatsappSettings } = useStore();
  const [checkoutMode, setCheckoutMode] = useState<'bag' | 'whatsapp'>('bag');

  useEffect(() => {
    if (!isOpen) {
      setCheckoutMode('bag');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const freeShippingThreshold = whatsappSettings.freeShippingThreshold;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  const inquiryItems: OrderInquiryItem[] = items.map((item) => ({
    productId: item.product.id,
    sku: item.product.sku,
    name: item.product.name,
    selectedColor: item.selectedColor,
    variantLabel: item.product.variantGroup?.label,
    selectedVariant: item.selectedVariant,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-[#181715]/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside className="relative z-10 w-full max-w-md bg-[var(--color-bg-canvas)] border-l border-[var(--color-border-subtle)] shadow-[var(--shadow-lg)] flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
          <div className="flex items-center gap-2.5">
            {checkoutMode === 'whatsapp' ? (
              <WhatsAppIcon className="h-4 w-4 text-[#1D7A4C]" />
            ) : (
              <ShoppingBag className="h-4 w-4 text-[var(--color-accent)]" />
            )}
            <h2 className="font-display text-base font-semibold">
              {checkoutMode === 'whatsapp'
                ? 'WhatsApp Order Inquiry'
                : `Your Bag (${items.reduce((acc, i) => acc + i.quantity, 0)})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--color-bg-subtle)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {checkoutMode === 'whatsapp' && items.length > 0 ? (
          <div className="flex-1 overflow-y-auto p-5">
            <WhatsAppOrderPanel
              items={inquiryItems}
              onBack={() => setCheckoutMode('bag')}
              backLabel="Back to Shopping Bag"
            />
          </div>
        ) : (
          <>
            {/* Shipping progress */}
            <div className="px-5 py-3 bg-[var(--color-bg-subtle)] border-b border-[var(--color-border-subtle)]">
              <p className="text-xs text-[var(--color-ink-secondary)]">
                {remaining === 0
                  ? 'You unlocked complimentary express shipping.'
                  : `Add $${remaining} more for complimentary express shipping.`}
              </p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--color-border-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-accent)] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`,
                  }}
                />
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="h-14 w-14 rounded-full bg-[var(--color-bg-subtle)] flex items-center justify-center mb-4">
                    <ShoppingBag className="h-6 w-6 text-[var(--color-ink-muted)]" />
                  </div>
                  <p className="font-display text-base font-semibold text-[var(--color-ink-primary)]">
                    Your bag is currently empty
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)] max-w-xs">
                    Explore our precision audio instruments, mechanical keyboards, and carry essentials.
                  </p>
                  <Button variant="primary" className="mt-5" onClick={onClose}>
                    Continue Browsing
                  </Button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.selectedColor}-${item.selectedVariant ?? ''}`}
                      className="flex gap-3.5 p-3 rounded-[var(--radius-md)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)]"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.imageAlt}
                        className="h-20 w-20 rounded-[var(--radius-xs)] object-cover bg-[var(--color-bg-subtle)] shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-display text-sm font-semibold text-[var(--color-ink-primary)] truncate">
                              {item.product.name}
                            </h3>
                            <p className="text-xs text-[var(--color-ink-muted)] truncate">
                              Finish: {item.selectedColor}
                              {item.selectedVariant ? ` · ${item.selectedVariant}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onRemoveItem(
                                item.product.id,
                                item.selectedColor,
                                item.selectedVariant
                              )
                            }
                            aria-label={`Remove ${item.product.name}`}
                            className="text-[var(--color-ink-muted)] hover:text-[var(--color-accent)] cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(
                                  item.product.id,
                                  item.selectedColor,
                                  item.selectedVariant,
                                  -1
                                )
                              }
                              aria-label="Decrease quantity"
                              className="h-7 w-7 inline-flex items-center justify-center hover:bg-[var(--color-bg-subtle)] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center font-mono text-xs tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQty(
                                  item.product.id,
                                  item.selectedColor,
                                  item.selectedVariant,
                                  1
                                )
                              }
                              aria-label="Increase quantity"
                              className="h-7 w-7 inline-flex items-center justify-center hover:bg-[var(--color-bg-subtle)] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="font-mono text-sm font-semibold tabular-nums">
                            ${item.unitPrice * item.quantity}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-5 border-t border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] space-y-2.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--color-ink-secondary)]">Subtotal</span>
                  <span className="font-mono text-base font-semibold tabular-nums">
                    ${subtotal}
                  </span>
                </div>
                <Button
                  variant="whatsapp"
                  fullWidth
                  size="lg"
                  leftIcon={<WhatsAppIcon className="h-4 w-4" />}
                  onClick={() => setCheckoutMode('whatsapp')}
                >
                  Order Bag on WhatsApp
                </Button>
                <Button variant="outline" fullWidth size="md" onClick={onClose}>
                  Continue Browsing
                </Button>
              </div>
            )}
          </>
        )}
      </aside>
    </div>
  );
};
