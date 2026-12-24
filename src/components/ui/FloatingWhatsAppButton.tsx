import React, { useState } from 'react';
import { ExternalLink, MessageCircle, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { Button } from './Button';
import { WhatsAppIcon } from './WhatsAppIcon';

const QUICK_PROMPTS = [
  'Check product availability & delivery time',
  'Ask about 15% Studio Bundle discount',
  'Follow up on my INQ- order reference',
];

export const FloatingWhatsAppButton: React.FC = () => {
  const { whatsappSettings } = useStore();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(
    'Hello KADENCE Studio, I have a question about your hardware.'
  );

  const waUrl = buildWhatsAppUrl(message, whatsappSettings.e164Digits);

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp quick chat"
          className="w-[310px] sm:w-[340px] rounded-[var(--radius-lg)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] shadow-[var(--shadow-lg)] overflow-hidden animate-fade-slide-up"
        >
          <div className="bg-[#1D7A4C] px-4 py-3.5 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold truncate">
                  {whatsappSettings.businessName}
                </p>
                <p className="font-mono text-[10px] text-white/85 truncate">
                  {whatsappSettings.displayNumber} · Studio Concierge
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp widget"
              className="h-7 w-7 inline-flex items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 bg-[var(--color-bg-canvas)]">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() =>
                    setMessage(
                      `Hello ${whatsappSettings.businessName}, I'd like to: ${prompt.toLowerCase()}.`
                    )
                  }
                  className="rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 text-[11px] text-[var(--color-ink-secondary)] hover:border-[var(--color-ink-primary)] hover:text-[var(--color-ink-primary)] transition-colors cursor-pointer text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              aria-label="WhatsApp quick message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] p-2.5 text-xs text-[var(--color-ink-primary)] focus:border-[var(--color-accent)] focus:outline-none"
            />

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button
                variant="whatsapp"
                fullWidth
                size="md"
                leftIcon={<WhatsAppIcon className="h-4 w-4" />}
                rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                Start WhatsApp Chat
              </Button>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close WhatsApp concierge' : 'Open WhatsApp concierge'}
        aria-expanded={open}
        className="group inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 rounded-full bg-[#1D7A4C] hover:bg-[#16603B] text-white shadow-[var(--shadow-lg)] transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
      >
        {open ? (
          <MessageCircle className="h-5 w-5" />
        ) : (
          <WhatsAppIcon className="h-5 w-5" />
        )}
        <span className="font-display text-xs sm:text-sm font-semibold tracking-tight">
          WhatsApp
        </span>
      </button>
    </div>
  );
};
