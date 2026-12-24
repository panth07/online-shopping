import React from 'react';
import { ArrowLeft, Compass, HelpCircle, Search } from 'lucide-react';
import { AppPage } from '../../utils/routes';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';

interface NotFoundPageProps {
  onNavigate: (page: AppPage, sectionId?: string) => void;
  onOpenSearch: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onNavigate,
  onOpenSearch,
}) => {
  return (
    <section className="py-16 sm:py-24 bg-[var(--color-bg-canvas)] editorial-grid-bg min-h-[70vh] flex items-center">
      <Container className="max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 mb-5">
          <Badge tone="accent" dot>
            Error 404 · Route Not Found
          </Badge>
        </div>

        <p
          aria-hidden="true"
          className="font-mono text-7xl sm:text-9xl font-bold tracking-tighter text-[var(--color-ink-primary)]/12 select-none leading-none"
        >
          404
        </p>

        <h1 className="-mt-6 sm:-mt-9 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--color-ink-primary)]">
          Signal Lost — Page Not Found
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[var(--color-ink-secondary)] max-w-xl mx-auto leading-relaxed">
          The page or hardware link you requested doesn&apos;t exist or may have moved.
          Return to the main studio catalog or jump straight to a section below.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="primary"
            size="lg"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => onNavigate('home')}
          >
            Back to Storefront
          </Button>
          <Button
            variant="outline"
            size="lg"
            leftIcon={<Compass className="h-4 w-4 text-[var(--color-accent)]" />}
            onClick={() => onNavigate('home', 'featured')}
          >
            Explore Featured Gear
          </Button>
          <Button
            variant="secondary"
            size="lg"
            leftIcon={<Search className="h-4 w-4" />}
            onClick={onOpenSearch}
          >
            Search Catalog
          </Button>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--color-border-subtle)] flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--color-ink-secondary)]">
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="inline-flex items-center gap-1.5 hover:text-[var(--color-ink-primary)] cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[var(--color-accent)]" />
            Visit FAQ
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-[var(--color-ink-primary)] cursor-pointer"
          >
            Contact Studio Support
          </button>
          <button
            type="button"
            onClick={() => onNavigate('shipping')}
            className="hover:text-[var(--color-ink-primary)] cursor-pointer"
          >
            Shipping &amp; Returns
          </button>
        </div>
      </Container>
    </section>
  );
};
