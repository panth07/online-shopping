import React from 'react';

interface KadenceLogoProps {
  tone?: 'dark' | 'light';
  className?: string;
}

export const KadenceLogo: React.FC<KadenceLogoProps> = ({
  tone = 'dark',
  className = '',
}) => {
  const textColor =
    tone === 'light'
      ? 'text-[var(--color-ink-inverse)]'
      : 'text-[var(--color-ink-primary)]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="6"
          fill={tone === 'light' ? '#F6F4F0' : '#181715'}
        />
        <rect
          x="6.5"
          y="7"
          width="3"
          height="14"
          rx="1.5"
          fill={tone === 'light' ? '#181715' : '#F6F4F0'}
        />
        <rect
          x="12.5"
          y="10"
          width="3"
          height="8"
          rx="1.5"
          fill="#C45C26"
        />
        <rect
          x="18.5"
          y="7"
          width="3"
          height="14"
          rx="1.5"
          fill={tone === 'light' ? '#181715' : '#F6F4F0'}
        />
      </svg>
      <span className={`font-display text-lg font-bold tracking-[0.06em] uppercase ${textColor}`}>
        KADENCE
      </span>
    </span>
  );
};
