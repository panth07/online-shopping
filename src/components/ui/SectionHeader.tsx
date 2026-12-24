import React from 'react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  rightSlot,
  align = 'left',
  className = '',
}) => {
  if (align === 'center') {
    return (
      <div className={`mx-auto max-w-2xl text-center mb-10 sm:mb-12 ${className}`}>
        {eyebrow && (
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-ink-secondary)]">
              {eyebrow}
            </span>
          </div>
        )}
        <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[var(--color-ink-primary)]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-3 text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
            {subtitle}
          </p>
        )}
        {rightSlot && <div className="mt-5 flex justify-center">{rightSlot}</div>}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-8 sm:mb-10 ${className}`}
    >
      <div className="max-w-xl">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-ink-secondary)]">
              {eyebrow}
            </span>
          </div>
        )}
        <h2 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight text-[var(--color-ink-primary)] leading-[1.12]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2.5 text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};
