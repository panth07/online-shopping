import React from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'dark' | 'outline';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  dot?: boolean;
  children: React.ReactNode;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral:
    'bg-[var(--color-bg-subtle)] text-[var(--color-ink-secondary)] border border-[var(--color-border-subtle)]',
  accent:
    'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent)]/20',
  success:
    'bg-[var(--color-success-soft)] text-[var(--color-success)] border border-[var(--color-success)]/20',
  dark: 'bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] border border-transparent',
  outline:
    'bg-transparent text-[var(--color-ink-secondary)] border border-[var(--color-border-strong)]',
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  dot = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-medium uppercase tracking-[0.08em] leading-none whitespace-nowrap',
        toneClasses[tone],
        className,
      ].join(' ')}
      {...props}
    >
      {dot && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-current shrink-0"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
};
