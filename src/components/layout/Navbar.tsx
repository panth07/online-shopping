import React, { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, X, ArrowRight } from 'lucide-react';
import { Container } from '../ui/Container';
import { KadenceLogo } from '../ui/KadenceLogo';
import { NavLinkItem, ProductCategoryId } from '../../types/store';
import { AppPage } from '../../utils/routes';

interface NavbarProps {
  navLinks: NavLinkItem[];
  activePage: AppPage;
  bagCount: number;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  onSelectCategory?: (category: ProductCategoryId | 'all') => void;
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  navLinks,
  activePage,
  bagCount,
  onOpenSearch,
  onOpenBag,
  onSelectCategory,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent, item: NavLinkItem) => {
    e.preventDefault();
    if (item.categoryFilter) {
      onSelectCategory?.(item.categoryFilter);
    }
    onNavigate(item.page ?? 'home', item.sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] text-[11px] sm:text-xs py-2 px-4 text-center border-b border-[var(--color-border-dark)]">
        <p className="font-mono tracking-wide flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>FREE EXPRESS SHIPPING OVER $150</span>
          <span className="hidden sm:inline text-[var(--color-accent)]" aria-hidden="true">•</span>
          <span className="hidden sm:inline">2-YEAR HARDWARE WARRANTY</span>
          <span className="text-[var(--color-accent)] hidden sm:inline" aria-hidden="true">•</span>
          <a
            href="#bundles"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home', 'bundles');
            }}
            className="underline decoration-[var(--color-accent)] underline-offset-4 hover:text-[var(--color-accent)] transition-colors"
          >
            STUDIO BUNDLE SAVE 15%
          </a>
        </p>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-[var(--color-bg-canvas)]/92 backdrop-blur-md border-b border-[var(--color-border-subtle)] shadow-[var(--shadow-xs)]'
            : 'bg-[var(--color-bg-canvas)]/85 backdrop-blur-sm border-b border-[var(--color-border-subtle)]/70'
        }`}
      >
        <Container>
          <div className="flex h-16 sm:h-[72px] items-center justify-between gap-4">
            {/* Left: Mobile Menu Button + Logo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)] transition-colors cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('home');
                }}
                aria-label="Kadence home"
                className="inline-flex items-center focus-visible:rounded-[var(--radius-sm)]"
              >
                <KadenceLogo />
              </a>
            </div>

            {/* Center: Desktop Navigation Links */}
            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
              {navLinks.map((item) => {
                const isActive =
                  item.page && item.page !== 'home' && activePage === item.page;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item)}
                    className={`relative py-1 text-sm font-medium transition-colors after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:bg-[var(--color-accent)] after:transition-all after:duration-200 ${
                      isActive
                        ? 'text-[var(--color-ink-primary)] after:w-full'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)] after:w-0 hover:after:w-full'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            {/* Right: Search Icon + Shopping Bag */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Search products"
                className="inline-flex h-10 items-center gap-2 px-3 sm:px-3.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-ink-primary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-subtle)]/50 transition-all cursor-pointer"
              >
                <Search className="h-4 w-4 text-[var(--color-ink-secondary)]" />
                <span className="hidden sm:inline text-xs font-medium text-[var(--color-ink-secondary)]">
                  Search
                </span>
                <kbd className="hidden md:inline-flex items-center rounded bg-[var(--color-bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-ink-muted)]">
                  /
                </kbd>
              </button>

              <button
                type="button"
                onClick={onOpenBag}
                aria-label={`Shopping bag with ${bagCount} items`}
                className="relative inline-flex h-10 items-center gap-2 px-3.5 rounded-full bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] hover:bg-[var(--color-accent)] transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="text-xs font-medium hidden sm:inline">Bag</span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/15 px-1.5 font-mono text-[11px] font-semibold tabular-nums">
                  {bagCount}
                </span>
              </button>
            </div>
          </div>
        </Container>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#181715]/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-over Panel */}
          <div className="fixed inset-y-0 left-0 w-full max-w-xs bg-[var(--color-bg-canvas)] border-r border-[var(--color-border-subtle)] shadow-[var(--shadow-lg)] flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[var(--color-border-subtle)]">
              <KadenceLogo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-[var(--color-ink-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSearch();
                }}
                className="w-full flex items-center justify-between h-11 px-3.5 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-sm text-[var(--color-ink-muted)] mb-6 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Search className="h-4 w-4" />
                  <span>Search gear, audio, carry...</span>
                </span>
              </button>

              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] mb-3">
                Navigation
              </p>
              <ul className="space-y-1">
                {navLinks.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item)}
                      className="flex items-center justify-between py-3 px-2 rounded-[var(--radius-sm)] font-display text-lg font-medium text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-subtle)] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 text-[var(--color-ink-muted)]" />
                    </a>
                  </li>
                ))}
              </ul>

              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] mt-6 mb-2">
                Policies &amp; Help
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <a
                  href="#/shipping-returns"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate('shipping');
                  }}
                  className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
                >
                  Shipping &amp; Returns
                </a>
                <a
                  href="#/privacy-policy"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate('privacy');
                  }}
                  className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
                >
                  Privacy Policy
                </a>
                <a
                  href="#/terms"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate('terms');
                  }}
                  className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
                >
                  Terms
                </a>
                <a
                  href="#/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate('admin');
                  }}
                  className="rounded-[var(--radius-xs)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 py-2 text-[var(--color-accent)] font-medium"
                >
                  Admin Console
                </a>
              </div>

              <div className="mt-6 rounded-[var(--radius-md)] bg-[var(--color-bg-subtle)] p-4 border border-[var(--color-border-subtle)]">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-accent)] font-medium">
                  2026 Studio Offer
                </p>
                <p className="mt-1 text-sm font-medium text-[var(--color-ink-primary)]">
                  Save 15% when pairing any Keyboard &amp; Audio unit.
                </p>
                <a
                  href="#bundles"
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigate('home', 'bundles');
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-primary)] underline underline-offset-4"
                >
                  Explore Bundles
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="p-5 border-t border-[var(--color-border-subtle)] text-xs text-[var(--color-ink-secondary)] flex items-center justify-between">
              <span>hello@kadencegear.com</span>
              <span className="font-mono">2-Yr Warranty</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
