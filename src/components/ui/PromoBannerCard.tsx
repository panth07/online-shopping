import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PromoBannerItem } from '../../types/store';
import { Button } from './Button';
import { Badge } from './Badge';

interface PromoBannerCardProps {
  banner: PromoBannerItem;
  layout?: 'split' | 'overlay';
  onAction?: () => void;
}

export const PromoBannerCard: React.FC<PromoBannerCardProps> = ({
  banner,
  layout = 'overlay',
  onAction,
}) => {
  if (layout === 'split') {
    const isDark = banner.tone === 'dark';
    return (
      <div
        className={`relative overflow-hidden rounded-[var(--radius-lg)] border ${
          isDark
            ? 'bg-[var(--color-bg-dark)] border-[var(--color-border-dark)] text-[var(--color-ink-inverse)]'
            : 'bg-[var(--color-bg-subtle)] border-[var(--color-border-subtle)] text-[var(--color-ink-primary)]'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col items-start">
            {banner.badge && (
              <Badge tone={isDark ? 'accent' : 'dark'} className="mb-4">
                {banner.badge}
              </Badge>
            )}
            <span
              className={`font-mono text-xs uppercase tracking-[0.12em] ${
                isDark ? 'text-[var(--color-ink-inverse-muted)]' : 'text-[var(--color-ink-secondary)]'
              }`}
            >
              {banner.eyebrow}
            </span>
            <h3 className="mt-2 font-display text-2xl sm:text-3xl lg:text-[36px] font-semibold leading-[1.12] tracking-tight">
              {banner.title}
            </h3>
            <p
              className={`mt-3 text-sm sm:text-base leading-relaxed max-w-md ${
                isDark ? 'text-[var(--color-ink-inverse-muted)]' : 'text-[var(--color-ink-secondary)]'
              }`}
            >
              {banner.description}
            </p>
            <div className="mt-6">
              <a href={banner.ctaHref} onClick={onAction}>
                <Button
                  variant={isDark ? 'inverse' : 'primary'}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  {banner.ctaLabel}
                </Button>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative h-64 sm:h-80 lg:h-full min-h-[280px] w-full overflow-hidden">
            <img
              src={banner.image}
              alt={banner.imageAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative overflow-hidden rounded-[var(--radius-lg)] min-h-[340px] sm:min-h-[380px] flex items-end border border-[var(--color-border-subtle)] bg-[var(--color-bg-dark)]">
      <img
        src={banner.image}
        alt={banner.imageAlt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#181715]/92 via-[#181715]/55 to-[#181715]/15"
        aria-hidden="true"
      />
      <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-lg text-[var(--color-ink-inverse)]">
        <div className="flex items-center gap-2 mb-3">
          {banner.badge && <Badge tone="accent">{banner.badge}</Badge>}
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D7D1C7]">
            {banner.eyebrow}
          </span>
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-white">
          {banner.title}
        </h3>
        <p className="mt-2.5 text-sm text-[#DCD6CC] leading-relaxed">
          {banner.description}
        </p>
        <div className="mt-5">
          <a href={banner.ctaHref} onClick={onAction}>
            <Button
              variant="inverse"
              size="md"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              {banner.ctaLabel}
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};
