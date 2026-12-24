import React from 'react';
import { ArrowRight, Play, ShieldCheck, Sparkles, Sliders } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { Container } from '../ui/Container';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { Product } from '../../types/store';

interface HeroSectionProps {
  heroImage: string;
  spotlightProduct?: Product;
  onQuickViewSpotlight?: (product: Product) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroImage,
  spotlightProduct,
  onQuickViewSpotlight,
}) => {
  const { whatsappSettings } = useStore();
  const heroWaUrl = buildWhatsAppUrl(
    `Hello ${whatsappSettings.businessName}, I'm browsing the storefront and would like help choosing a product.`,
    whatsappSettings.e164Digits
  );

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] editorial-grid-bg"
    >
      {/* Subtle warm radial ambient glow */}
      <div
        className="pointer-events-none absolute -top-32 right-0 h-[520px] w-[520px] rounded-full bg-[var(--color-accent)]/10 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative py-10 sm:py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Promotional Copy & CTAs */}
          <div className="lg:col-span-6 flex flex-col items-start animate-fade-slide-up">
            <Badge tone="accent" dot className="mb-5">
              2026 Studio Edition — Series 04
            </Badge>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.035em] text-[var(--color-ink-primary)] leading-[1.06]">
              Precision Audio &amp; Gear Built for{' '}
              <span className="text-[var(--color-accent)]">Deep Focus.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[var(--color-ink-secondary)] leading-relaxed max-w-xl">
              CNC-machined acoustics, hot-swappable desk instruments, and weatherproof
              everyday carry designed with warm architectural restraint.
            </p>

            {/* Primary & Secondary CTA Buttons */}
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3.5 w-full sm:w-auto">
              <a href="#featured" className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Explore Collection
                </Button>
              </a>
              <a href="#new-arrivals" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  leftIcon={<Sparkles className="h-4 w-4 text-[var(--color-accent)]" />}
                >
                  Shop New Arrivals
                </Button>
              </a>
            </div>

            <div className="mt-4">
              <a
                href={heroWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#1D7A4C] hover:text-[#16603B] underline decoration-[#1D7A4C]/40 underline-offset-4 transition-colors"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Order or ask questions on WhatsApp ({whatsappSettings.displayNumber})</span>
              </a>
            </div>

            {/* Technical Highlights Bar */}
            <dl className="mt-9 sm:mt-11 pt-6 border-t border-[var(--color-border-subtle)] grid grid-cols-3 gap-4 sm:gap-8 w-full max-w-lg">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                  Isolation
                </dt>
                <dd className="mt-1 font-display text-lg sm:text-xl font-semibold text-[var(--color-ink-primary)] tabular-nums">
                  48dB ANC
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                  Chassis
                </dt>
                <dd className="mt-1 font-display text-lg sm:text-xl font-semibold text-[var(--color-ink-primary)]">
                  6063 Alloy
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                  Coverage
                </dt>
                <dd className="mt-1 font-display text-lg sm:text-xl font-semibold text-[var(--color-ink-primary)] tabular-nums">
                  2-Yr Studio
                </dd>
              </div>
            </dl>
          </div>

          {/* Right: Editorial Hero Banner Photography Frame */}
          <div className="lg:col-span-6 relative">
            <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border-strong)]/60 bg-[var(--color-bg-dark)] shadow-[var(--shadow-lg)] aspect-[4/3] sm:aspect-[16/11] lg:aspect-[5/4]">
              <img
                src={heroImage}
                alt="Kadence studio workspace featuring precision audio headphones and mechanical keyboard"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />

              {/* Directional Editorial Contrast Scrim */}
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#181715]/85 via-[#181715]/20 to-transparent"
                aria-hidden="true"
              />

              {/* Top Floating Spec Tag */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#181715]/75 backdrop-blur-md px-3 py-1.5 border border-white/15 font-mono text-[11px] text-white">
                  <Sliders className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                  <span>ACOUSTIC + DESK SYSTEM</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 font-mono text-[11px] font-medium text-[var(--color-ink-primary)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-success)]" />
                  In Stock · Fast Dispatch
                </span>
              </div>

              {/* Bottom Floating Flagship Product Callout */}
              {spotlightProduct && (
                <div className="absolute bottom-4 left-4 right-4 rounded-[var(--radius-md)] bg-[#181715]/82 backdrop-blur-md border border-white/15 p-3.5 sm:p-4 text-white flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#D7D1C7]">
                      Flagship Release · {spotlightProduct.sku}
                    </p>
                    <p className="font-display text-sm sm:text-base font-semibold text-white truncate">
                      {spotlightProduct.name} — ${spotlightProduct.price}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickViewSpotlight?.(spotlightProduct)}
                    className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] px-3.5 py-2 text-xs font-medium text-white transition-colors cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Inspect</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
