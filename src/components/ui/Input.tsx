import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  wrapperClassName?: string;
}

export const Input: React.FC<InputProps> = ({
  leftIcon,
  rightSlot,
  wrapperClassName = '',
  className = '',
  ...props
}) => {
  return (
    <div
      className={[
        'flex items-center gap-2.5 h-11 px-3.5 rounded-[var(--radius-sm)]',
        'bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)]',
        'focus-within:border-[var(--color-accent)] focus-within:shadow-[var(--shadow-focus)] transition-all duration-200',
        wrapperClassName,
      ].join(' ')}
    >
      {leftIcon && (
        <span className="text-[var(--color-ink-muted)] shrink-0 inline-flex">
          {leftIcon}
        </span>
      )}
      <input
        className={`w-full bg-transparent text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:outline-none ${className}`}
        {...props}
      />
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
};
