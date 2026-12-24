import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { ADMIN_CONFIG } from '../../config/admin';
import { useStore } from '../../context/StoreContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { KadenceLogo } from '../ui/KadenceLogo';

interface AdminLoginPageProps {
  onBackToStore: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onBackToStore,
}) => {
  const { loginAdmin } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await loginAdmin(email, password);
      if (!ok) {
        setError('Invalid admin email or password. Please verify your credentials.');
      } else {
        setError(null);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail(ADMIN_CONFIG.email);
    setPassword(ADMIN_CONFIG.password);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-canvas)] editorial-grid-bg flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between py-2">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Storefront</span>
        </button>

        <Badge tone="outline">Admin Portal</Badge>
      </div>

      <main className="my-auto py-8 flex items-center justify-center">
        <div className="w-full max-w-md rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-strong)] shadow-[var(--shadow-lg)] overflow-hidden animate-fade-slide-up">
          {/* Dark Editorial Card Header */}
          <div className="bg-[var(--color-bg-dark)] px-6 py-6 text-[var(--color-ink-inverse)] border-b border-[var(--color-border-dark)]">
            <KadenceLogo tone="light" />
            <div className="mt-4 flex items-center gap-2">
              <Lock className="h-4 w-4 text-[var(--color-accent)]" />
              <h1 className="font-display text-xl font-semibold text-white">
                Studio Admin Console
              </h1>
            </div>
            <p className="mt-1 text-xs text-[var(--color-ink-inverse-muted)]">
              Sign in to manage catalog inventory, pricing, categories, and WhatsApp settings.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-[var(--radius-sm)] border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-accent-hover)]"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kadencegear.com"
                className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3.5 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter studio password"
                  className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] pl-3.5 pr-11 text-sm text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded-full text-[var(--color-ink-muted)] hover:text-[var(--color-ink-primary)] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              disabled={submitting}
            >
              {submitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}
            </Button>

            {/* Demo Credentials Helper (local development only; stripped in production builds) */}
            {ADMIN_CONFIG.demoAccessEnabled && (
              <div className="rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/70 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-secondary)]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    Studio Demo Access
                  </span>
                  <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="font-mono text-[11px] font-semibold text-[var(--color-accent)] underline underline-offset-2 hover:text-[var(--color-accent-hover)] cursor-pointer"
                  >
                    Fill Credentials
                  </button>
                </div>
                <p className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                  Email: <span className="text-[var(--color-ink-primary)]">{ADMIN_CONFIG.email}</span>
                </p>
                <p className="font-mono text-[11px] text-[var(--color-ink-secondary)]">
                  Password: <span className="text-[var(--color-ink-primary)]">{ADMIN_CONFIG.password}</span>
                </p>
              </div>
            )}
          </form>
        </div>
      </main>

      <footer className="text-center text-xs text-[var(--color-ink-muted)] py-2">
        KADENCE Studio Operations Console · Local Browser Persistence Enabled
      </footer>
    </div>
  );
};
