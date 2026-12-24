import React, { useState } from 'react';
import {
  ArrowLeft,
  Boxes,
  ClipboardList,
  Database,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { KadenceLogo } from '../ui/KadenceLogo';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { CategoriesTab } from './CategoriesTab';
import { InquiriesTab } from './InquiriesTab';
import { InventoryTab } from './InventoryTab';
import { PricingTab } from './PricingTab';
import { ProductsTab } from './ProductsTab';
import { SettingsTab } from './SettingsTab';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'pricing'
  | 'inventory'
  | 'inquiries'
  | 'settings';

interface AdminDashboardProps {
  onBackToStore: () => void;
}

const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'pricing', label: 'Price & Discounts', icon: Tag },
  { id: 'inventory', label: 'Stock & Availability', icon: Boxes },
  { id: 'inquiries', label: 'Inquiries & Orders', icon: ClipboardList },
  { id: 'settings', label: 'WhatsApp & Settings', icon: Settings },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onBackToStore,
}) => {
  const {
    products,
    categories,
    inquiries,
    dbConnected,
    dbStats,
    whatsappSettings,
    logoutAdmin,
  } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const inStockCount = products.filter(
    (p) => p.inStock && (p.stockCount ?? 1) > 0
  ).length;
  const outOfStockCount = products.length - inStockCount;
  const discountedCount = products.filter(
    (p) => p.compareAtPrice && p.compareAtPrice > p.price
  ).length;
  const pendingInquiriesCount = inquiries.filter(
    (i) => i.status === 'pending_whatsapp_confirmation'
  ).length;

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[var(--color-border-dark)]">
        <div className="flex items-center gap-2.5">
          <KadenceLogo tone="light" />
          {!isMobile && <Badge tone="accent">ADMIN</Badge>}
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close admin menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-dark)] text-[#D7D1C7] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav aria-label="Admin sections" className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[var(--radius-sm)] text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--color-accent)] text-white'
                  : 'text-[#D7D1C7] hover:bg-[var(--color-bg-dark-elevated)] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--color-border-dark)] space-y-2">
        <button
          type="button"
          onClick={onBackToStore}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-sm)] text-xs font-medium text-[#D7D1C7] hover:bg-[var(--color-bg-dark-elevated)] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>View Live Storefront</span>
        </button>

        <button
          type="button"
          onClick={logoutAdmin}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[var(--radius-sm)] text-xs font-medium text-[#D7D1C7] hover:bg-[var(--color-bg-dark-elevated)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] border-r border-[var(--color-border-dark)]">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="fixed inset-0 bg-[#181715]/55 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] shadow-[var(--shadow-lg)]">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]/95 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-lg sm:text-xl font-semibold truncate">
              {activeNav.label}
            </h1>
            <Badge tone={dbConnected ? 'success' : 'outline'} className="hidden md:inline-flex">
              <Database className="h-3 w-3" />
              {dbConnected ? 'SQLite Connected' : 'Local Fallback'}
            </Badge>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={onBackToStore}
            >
              <span className="hidden sm:inline">Storefront</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<LogOut className="h-3.5 w-3.5" />}
              onClick={logoutAdmin}
            >
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Total Products
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums">
                    {products.length}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                    Across {categories.length} active categories
                  </p>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Availability
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[var(--color-success)]">
                    {inStockCount}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                    {outOfStockCount} currently out of stock
                  </p>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Customer Inquiries
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[var(--color-accent)]">
                    {inquiries.length}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                    {pendingInquiriesCount} pending WhatsApp confirmation
                  </p>
                </div>

                <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                    WhatsApp Receiver
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <WhatsAppIcon className="h-5 w-5 text-[#1D7A4C] shrink-0" />
                    <p className="font-mono text-sm font-semibold truncate">
                      {whatsappSettings.displayNumber}
                    </p>
                  </div>
                  <p className="mt-2 text-xs text-[var(--color-ink-secondary)] truncate">
                    {dbStats.images} stored images · {discountedCount} discounted
                  </p>
                </div>
              </div>

              {/* Quick Management Shortcuts */}
              <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5">
                <h2 className="font-display text-base font-semibold mb-3">
                  Quick Actions
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveTab('products')}
                  >
                    Manage Products
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('inquiries')}
                  >
                    Review Customer Inquiries ({inquiries.length})
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('categories')}
                  >
                    Manage Categories
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('pricing')}
                  >
                    Adjust Prices &amp; Discounts
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('inventory')}
                  >
                    Update Stock
                  </Button>
                  <Button
                    variant="whatsapp"
                    size="sm"
                    onClick={() => setActiveTab('settings')}
                  >
                    Configure WhatsApp Number
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'products' && <ProductsTab />}
          {activeTab === 'categories' && <CategoriesTab />}
          {activeTab === 'pricing' && <PricingTab />}
          {activeTab === 'inventory' && <InventoryTab />}
          {activeTab === 'inquiries' && <InquiriesTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </main>
      </div>
    </div>
  );
};
