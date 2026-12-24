import React from 'react';
import { Cpu, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { Container } from '../ui/Container';

const VALUE_PROPS = [
  {
    icon: Cpu,
    title: 'Anodized Precision',
    description: 'CNC-milled 6063 aluminum & acoustic-grade materials',
  },
  {
    icon: Truck,
    title: 'Express Dispatch',
    description: 'Complimentary tracked courier over $150',
  },
  {
    icon: ShieldCheck,
    title: '2-Year Studio Warranty',
    description: 'Direct hardware replacement & repair guarantee',
  },
  {
    icon: RotateCcw,
    title: '30-Day Desk Trial',
    description: 'Test in your real studio setup, risk-free',
  },
];

export const ValuePropsSection: React.FC = () => {
  return (
    <section
      aria-label="Engineering standards and customer guarantees"
      className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]"
    >
      <Container>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--color-border-subtle)]">
          {VALUE_PROPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-start gap-3.5 py-5 sm:px-5 lg:px-6 ${
                  idx < 2 ? 'sm:border-b lg:border-b-0 sm:border-[var(--color-border-subtle)]' : ''
                } ${idx % 2 === 1 ? 'sm:border-l lg:border-l-0 sm:border-[var(--color-border-subtle)]' : ''} first:lg:pl-0 last:lg:pr-0`}
              >
                <div className="h-9 w-9 rounded-[var(--radius-sm)] bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)] flex items-center justify-center shrink-0 text-[var(--color-accent)]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[var(--color-ink-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
};
