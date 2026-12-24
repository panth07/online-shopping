import React from 'react';
import { ArrowRight, Compass, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { AppPage } from '../../utils/routes';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { PageHero } from './PageHero';

interface AboutPageProps {
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

const PRINCIPLES = [
  {
    icon: Cpu,
    title: 'Anodized & Machined Permanence',
    description:
      'We build with bead-blasted 6063 aluminum, solid brass switches, and 1000D ballistic nylon so daily tools patina gracefully rather than wearing out.',
  },
  {
    icon: Compass,
    title: 'Neutral Acoustic Calibration',
    description:
      'Every wireless headphone, earbud, and speaker is tuned in our Seattle lab for zero-fatigue studio clarity across long creative work blocks.',
  },
  {
    icon: Layers,
    title: 'Modular & Repair-Friendly',
    description:
      'Hot-swappable mechanical switches, replaceable lambskin ear pads, and standardized USB-C power keep every instrument serviceable for years.',
  },
];

const STATS = [
  { label: 'Founded in Seattle', value: '2021' },
  { label: 'Hardware Instruments', value: '18+' },
  { label: 'Acoustic Isolation', value: '48dB' },
  { label: 'Direct Coverage', value: '2 Years' },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-[var(--color-bg-canvas)]">
      <PageHero
        eyebrow="Our Studio"
        title="Industrial Restraint Meets Tactile Precision."
        subtitle="Founded in Seattle, KADENCE designs audio hardware, mechanical desk instruments, and weatherproof everyday carry for calm, distraction-free work."
        breadcrumbLabel="About Us"
        metaPill="Seattle Design Lab"
        onNavigateHome={() => onNavigate('home')}
      />

      {/* Editorial Story Split */}
      <section className="py-12 sm:py-16 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] aspect-[4/3]">
              <img
                src="/images/workspace-1.jpg"
                alt="Kadence acoustic studio monitor speaker and headphones under warm lighting"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <div className="lg:col-span-6 space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-accent)]">
                Why We Build
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-ink-primary)] leading-tight">
                Tools that respect your attention and feel honest in hand.
              </h2>
              <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
                Most consumer electronics trade tactile satisfaction for disposable plastic
                and bright RGB clutter. KADENCE started with a simple sketch: bring
                warm architectural materials—machined aluminum, acoustic wool, and waxed
                ballistic weaves—into a unified ecosystem for desk and transit.
              </p>
              <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
                From planar wireless headphones engineered for 60-hour endurance to
                gasket-mounted mechanical boards and weather-sealed commuter packs, every
                batch is assembled in limited numbered runs and verified directly by our
                studio technicians.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => onNavigate('home', 'featured')}
                >
                  Explore Hardware
                </Button>
                <Button
                  variant="outline"
                  onClick={() => onNavigate('contact')}
                >
                  Visit or Contact Studio
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Studio Metrics Strip */}
      <section className="py-10 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)]">
        <Container>
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-inverse-muted)]">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Engineering Pillars */}
      <section className="py-14 sm:py-18">
        <Container>
          <div className="max-w-xl mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-accent)] mb-2">
              Design Standards
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--color-ink-primary)]">
              Three Principles Behind Every Batch
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 space-y-3"
                >
                  <div className="h-10 w-10 rounded-[var(--radius-sm)] bg-[var(--color-accent-soft)] text-[var(--color-accent)] flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Direct Consultation CTA */}
          <div className="mt-12 rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="h-6 w-6 text-[var(--color-accent)] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
                  Personal Gear Advice &amp; Studio Orders
                </h3>
                <p className="mt-1 text-sm text-[var(--color-ink-secondary)] max-w-xl">
                  Every product carries a 2-year warranty and direct guidance from our Seattle
                  team before and after purchase.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              className="shrink-0"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => onNavigate('contact')}
            >
              Talk to Our Studio
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
};
