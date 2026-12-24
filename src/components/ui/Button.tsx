import React from 'react';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'inverse'
  | 'whatsapp';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] hover:bg-[var(--color-accent)] shadow-[var(--shadow-sm)]',
  accent:
    'bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] shadow-[var(--shadow-sm)]',
  secondary:
    'bg-[var(--color-bg-subtle)] text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-muted)] border border-[var(--color-border-subtle)]',
  outline:
    'bg-transparent text-[var(--color-ink-primary)] border border-[var(--color-border-strong)] hover:border-[var(--color-ink-primary)] hover:bg-[var(--color-bg-subtle)]/60',
  ghost:
    'bg-transparent text-[var(--color-ink-primary)] hover:bg-[var(--color-bg-subtle)]',
  inverse:
    'bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)] hover:bg-white shadow-[var(--shadow-sm)]',
  whatsapp:
    'bg-[#1D7A4C] text-white hover:bg-[#16603B] shadow-[var(--shadow-sm)]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-12 px-6 sm:px-7 text-[15px] gap-2.5',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  pill = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center font-medium tracking-[-0.01em] transition-all duration-200 cursor-pointer select-none',
        'active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none',
        pill ? 'rounded-full' : 'rounded-[var(--radius-sm)]',
        fullWidth ? 'w-full' : '',
        variantClasses[variant],
        sizeClasses[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
    </button>
  );
};
