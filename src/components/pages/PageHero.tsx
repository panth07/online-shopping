import React from 'react';
import { ChevronRight } from 'lucide-react';
import { AppPage } from '../../utils/routes';
import { Badge } from '../ui/Badge';
import { Container } from '../ui/Container';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  metaPill?: string;
  onNavigateHome: () => void;
  onNavigate?: (page: AppPage) => void;
}

export const PageHero: React.FC<PageHeroProps> = ({
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
  metaPill,
  onNavigateHome,
}) => {
  return (
    <section className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] editorial-grid-bg py-12 sm:py-16">
      <Container>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 font-mono text-xs text-[var(--color-ink-muted)] mb-5"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className="hover:text-[var(--color-ink-primary)] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-[var(--color-ink-primary)] font-medium">
            {breadcrumbLabel}
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          <Badge tone="accent" dot>
            {eyebrow}
          </Badge>
          {metaPill && <Badge tone="neutral">{metaPill}</Badge>}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-[var(--color-ink-primary)] max-w-3xl leading-[1.1]">
          {title}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[var(--color-ink-secondary)] leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      </Container>
    </section>
  );
};
