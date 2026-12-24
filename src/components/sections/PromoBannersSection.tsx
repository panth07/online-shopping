import React from 'react';
import { Container } from '../ui/Container';
import { PromoBannerCard } from '../ui/PromoBannerCard';
import { PromoBannerItem } from '../../types/store';

interface PromoBannersSectionProps {
  primaryBanner: PromoBannerItem;
  secondaryBanners: PromoBannerItem[];
}

export const PromoBannersSection: React.FC<PromoBannersSectionProps> = ({
  primaryBanner,
  secondaryBanners,
}) => {
  return (
    <section
      id="bundles"
      aria-label="Featured seasonal promotions and bundles"
      className="scroll-mt-20 py-14 sm:py-18 lg:py-22 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)]"
    >
      <Container className="space-y-6">
        {/* Primary Wide Split Promotional Banner */}
        <PromoBannerCard banner={primaryBanner} layout="split" />

        {/* Dual Side-by-Side Promotional Banners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {secondaryBanners.map((banner) => (
            <PromoBannerCard key={banner.id} banner={banner} layout="overlay" />
          ))}
        </div>
      </Container>
    </section>
  );
};
