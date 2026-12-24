import React from 'react';
import { Container } from '../ui/Container';
import { PageHero } from './PageHero';

export interface PolicySection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface PolicyLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  lastUpdated: string;
  sections: PolicySection[];
  topCallout?: React.ReactNode;
  onNavigateHome: () => void;
}

export const PolicyLayout: React.FC<PolicyLayoutProps> = ({
  eyebrow,
  title,
  subtitle,
  breadcrumbLabel,
  lastUpdated,
  sections,
  topCallout,
  onNavigateHome,
}) => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[var(--color-bg-canvas)]">
      <PageHero
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        breadcrumbLabel={breadcrumbLabel}
        metaPill={`Updated ${lastUpdated}`}
        onNavigateHome={onNavigateHome}
      />

      <Container className="py-12 sm:py-16">
        {topCallout && <div className="mb-10">{topCallout}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sticky Contents Sidebar */}
          <aside
            aria-label="Document sections"
            className="lg:col-span-4 lg:sticky lg:top-24 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] mb-3">
              On This Page
            </p>
            <ol className="space-y-2 text-sm">
              {sections.map((sec, index) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(sec.id)}
                    className="w-full text-left flex items-baseline gap-2.5 py-1 text-[var(--color-ink-secondary)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-[11px] text-[var(--color-ink-muted)] tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="font-medium">{sec.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </aside>

          {/* Policy Content */}
          <div className="lg:col-span-8 space-y-8">
            {sections.map((sec, index) => (
              <section
                key={sec.id}
                id={sec.id}
                className="scroll-mt-24 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 sm:p-8"
              >
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="font-mono text-xs font-semibold text-[var(--color-accent)]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-ink-primary)]">
                    {sec.title}
                  </h2>
                </div>

                <div className="space-y-3 text-sm sm:text-[15px] text-[var(--color-ink-secondary)] leading-relaxed">
                  {sec.paragraphs.map((p, pIdx) => (
                    <p key={pIdx}>{p}</p>
                  ))}
                </div>

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2 border-t border-[var(--color-border-subtle)]/80 pt-4">
                    {sec.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm text-[var(--color-ink-secondary)]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] mt-2 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
};
