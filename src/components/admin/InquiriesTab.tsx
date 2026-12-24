import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  PackageCheck,
  RefreshCw,
  Store,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { InquiryStatus } from '../../types/store';
import { Badge, BadgeTone } from '../ui/Badge';
import { Button } from '../ui/Button';

const STATUS_META: Record<
  InquiryStatus,
  { label: string; tone: BadgeTone }
> = {
  pending_whatsapp_confirmation: {
    label: 'Pending Confirmation',
    tone: 'accent',
  },
  confirmed: { label: 'Confirmed', tone: 'success' },
  fulfilled: { label: 'Fulfilled', tone: 'dark' },
  cancelled: { label: 'Cancelled', tone: 'outline' },
};

export const InquiriesTab: React.FC = () => {
  const { inquiries, refreshInquiries, updateInquiryStatus, deleteInquiry } =
    useStore();
  const [filter, setFilter] = useState<'all' | InquiryStatus>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return inquiries;
    return inquiries.filter((inq) => inq.status === filter);
  }, [inquiries, filter]);

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    setBusyId(id);
    try {
      await updateInquiryStatus(id, status);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteInquiry(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
            Customer Inquiries &amp; Order Records ({inquiries.length})
          </h3>
          <p className="text-xs text-[var(--color-ink-secondary)]">
            Stored automatically in SQLite when customers submit WhatsApp inquiries. Confirm orders here once verified in WhatsApp.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={() => void refreshInquiries()}
        >
          Refresh Records
        </Button>
      </div>

      {/* Status Filter Bar */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl sm:rounded-full bg-[var(--color-bg-surface)] p-1.5 sm:p-1 border border-[var(--color-border-subtle)] w-fit max-w-full">
        {(
          [
            { id: 'all', label: `All (${inquiries.length})` },
            {
              id: 'pending_whatsapp_confirmation',
              label: 'Pending Confirmation',
            },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'fulfilled', label: 'Fulfilled' },
            { id: 'cancelled', label: 'Cancelled' },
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

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] py-12 px-4 text-center">
          <ClipboardList className="h-8 w-8 text-[var(--color-ink-muted)] mx-auto mb-3" />
          <p className="font-display text-base font-semibold text-[var(--color-ink-primary)]">
            No inquiry records found
          </p>
          <p className="mt-1 text-xs text-[var(--color-ink-secondary)] max-w-md mx-auto">
            When a customer clicks &ldquo;Order on WhatsApp&rdquo; on the storefront, their customer details, selected items, and total are recorded here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => {
            const meta = STATUS_META[inq.status] ?? STATUS_META.pending_whatsapp_confirmation;
            const isExpanded = expandedId === inq.id;
            return (
              <div
                key={inq.id}
                className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4 sm:p-5 space-y-4"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--color-border-subtle)]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[var(--color-ink-primary)]">
                      {inq.id}
                    </span>
                    <Badge tone={meta.tone} dot>
                      {meta.label}
                    </Badge>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--color-ink-muted)]">
                      <Clock className="h-3 w-3" />
                      {new Date(inq.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="font-mono text-base font-bold text-[var(--color-ink-primary)] tabular-nums">
                    ${inq.totalAmount}{' '}
                    <span className="text-xs font-normal text-[var(--color-ink-muted)]">
                      ({inq.totalQuantity} {inq.totalQuantity === 1 ? 'unit' : 'units'})
                    </span>
                  </div>
                </div>

                {/* Customer + Fulfillment Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="rounded-[var(--radius-sm)] bg-[var(--color-bg-canvas)] p-3 border border-[var(--color-border-subtle)] space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                      Customer Contact
                    </p>
                    <p className="font-display text-sm font-semibold text-[var(--color-ink-primary)]">
                      {inq.customerName}
                    </p>
                    <p className="font-mono text-[var(--color-ink-secondary)]">
                      {inq.customerPhone}
                      {inq.customerEmail ? ` · ${inq.customerEmail}` : ''}
                    </p>
                  </div>

                  <div className="rounded-[var(--radius-sm)] bg-[var(--color-bg-canvas)] p-3 border border-[var(--color-border-subtle)] space-y-1">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                      Fulfillment ({inq.fulfillmentMethod})
                    </p>
                    {inq.fulfillmentMethod === 'pickup' ? (
                      <p className="inline-flex items-center gap-1.5 text-[var(--color-ink-primary)] font-medium">
                        <Store className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                        Studio Pickup ($0)
                      </p>
                    ) : (
                      <div className="flex items-start gap-1.5 text-[var(--color-ink-primary)]">
                        <MapPin className="h-3.5 w-3.5 text-[var(--color-accent)] shrink-0 mt-0.5" />
                        <span>
                          {inq.streetAddress}, {inq.city} {inq.postalCode}
                          {inq.deliveryNotes ? ` — Note: ${inq.deliveryNotes}` : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Line Items */}
                <div className="rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] divide-y divide-[var(--color-border-subtle)]/70">
                  {inq.items.map((item, idx) => (
                    <div
                      key={`${inq.id}-${item.productId}-${idx}`}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--color-ink-primary)]">
                          {item.name}{' '}
                          <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                            ({item.productId})
                          </span>
                        </p>
                        <p className="text-[11px] text-[var(--color-ink-secondary)]">
                          Finish: {item.selectedColor}
                          {item.selectedVariant ? ` · ${item.selectedVariant}` : ''}
                        </p>
                      </div>
                      <div className="font-mono text-right shrink-0 tabular-nums">
                        <span className="font-semibold">${item.lineTotal}</span>{' '}
                        <span className="text-[var(--color-ink-muted)]">
                          (${item.unitPrice} × {item.quantity})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Message Preview Toggle */}
                {isExpanded && inq.whatsappMessage && (
                  <pre className="whitespace-pre-wrap rounded-[var(--radius-sm)] bg-[var(--color-bg-subtle)]/70 border border-[var(--color-border-subtle)] p-3 font-mono text-[11px] text-[var(--color-ink-primary)]">
                    {inq.whatsappMessage}
                  </pre>
                )}

                {/* Status Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : inq.id)}
                    className="font-mono text-xs text-[var(--color-ink-secondary)] underline underline-offset-4 hover:text-[var(--color-ink-primary)] cursor-pointer"
                  >
                    {isExpanded ? 'Hide WhatsApp Message' : 'View WhatsApp Message'}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {inq.status !== 'confirmed' && (
                      <Button
                        variant="whatsapp"
                        size="sm"
                        disabled={busyId === inq.id}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        onClick={() => void handleStatusChange(inq.id, 'confirmed')}
                      >
                        Confirm Order
                      </Button>
                    )}
                    {inq.status !== 'fulfilled' && (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={busyId === inq.id}
                        leftIcon={<PackageCheck className="h-3.5 w-3.5" />}
                        onClick={() => void handleStatusChange(inq.id, 'fulfilled')}
                      >
                        Mark Fulfilled
                      </Button>
                    )}
                    {inq.status !== 'cancelled' && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busyId === inq.id}
                        leftIcon={<XCircle className="h-3.5 w-3.5" />}
                        onClick={() => void handleStatusChange(inq.id, 'cancelled')}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busyId === inq.id}
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => void handleDelete(inq.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
