import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
  Twitter,
  Github,
} from 'lucide-react';
import { Container } from '../ui/Container';
import { KadenceLogo } from '../ui/KadenceLogo';
import { Button } from '../ui/Button';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { useStore } from '../../context/StoreContext';
import { AppPage } from '../../utils/routes';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

interface FooterLink {
  label: string;
  href: string;
  page: AppPage;
  sectionId?: string;
}

const FOOTER_LINK_COLUMNS: Array<{ heading: string; links: FooterLink[] }> = [
  {
    heading: 'Shop Gear',
    links: [
      { label: 'Wireless Audio', href: '#categories', page: 'home', sectionId: 'categories' },
      { label: 'Desk Instruments', href: '#categories', page: 'home', sectionId: 'categories' },
      { label: 'Everyday Carry', href: '#categories', page: 'home', sectionId: 'categories' },
      { label: 'New Arrivals', href: '#new-arrivals', page: 'home', sectionId: 'new-arrivals' },
      { label: 'Best Sellers', href: '#best-sellers', page: 'home', sectionId: 'best-sellers' },
      { label: 'Studio Bundles', href: '#bundles', page: 'home', sectionId: 'bundles' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About Us', href: '#/about', page: 'about' },
      { label: 'Contact Studio', href: '#/contact', page: 'contact' },
      { label: 'Frequently Asked Questions', href: '#/faq', page: 'faq' },
      { label: 'Design Philosophy', href: '#/about', page: 'about' },
      { label: 'Admin Console', href: '#/admin', page: 'admin' },
    ],
  },
  {
    heading: 'Support & Legal',
    links: [
      { label: 'Shipping & Return Policy', href: '#/shipping-returns', page: 'shipping' },
      { label: '2-Year Warranty', href: '#/shipping-returns', page: 'shipping' },
      { label: 'WhatsApp Ordering FAQ', href: '#/faq', page: 'faq' },
      { label: 'Privacy Policy', href: '#/privacy-policy', page: 'privacy' },
      { label: 'Terms & Conditions', href: '#/terms', page: 'terms' },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
  { label: 'X (Twitter)', href: 'https://x.com', icon: Twitter },
  { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
  { label: 'GitHub', href: 'https://github.com', icon: Github },
];

export const Footer: React.FC<{
  onOpenAdmin?: () => void;
  onNavigate?: (page: AppPage, sectionId?: string) => void;
}> = ({ onOpenAdmin, onNavigate }) => {
  const { whatsappSettings } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      id="footer"
      className="bg-[var(--color-bg-dark)] text-[var(--color-ink-inverse)] border-t border-[var(--color-border-dark)]"
    >
      {/* Top Newsletter & Brand Strip */}
      <div className="border-b border-[var(--color-border-dark)]">
        <Container className="py-12 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <KadenceLogo tone="light" />
              <p className="mt-4 text-sm sm:text-base text-[var(--color-ink-inverse-muted)] max-w-md leading-relaxed">
                Independent industrial hardware studio crafting tactile audio, desk
                instruments, and weatherproof everyday carry.
              </p>
            </div>

            <div className="lg:col-span-6 lg:max-w-lg lg:ml-auto w-full">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-accent)] mb-2">
                Studio Dispatch
              </p>
              <p className="text-sm text-[var(--color-ink-inverse)] mb-3.5">
                Get early access to limited anodized batches and firmware releases.
              </p>
              {subscribed ? (
                <div className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-success)]/20 border border-[var(--color-success)]/40 px-4 py-2.5 text-xs text-[#BCE3CE]">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>You&apos;re on the studio dispatch list.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col sm:flex-row gap-2.5"
                >
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                    className="h-11 flex-1 rounded-[var(--radius-sm)] bg-[var(--color-bg-dark-elevated)] border border-[var(--color-border-dark)] px-3.5 text-sm text-white placeholder:text-[var(--color-ink-inverse-muted)] focus:border-[var(--color-accent)] focus:outline-none"
                  />
                  <Button
                    type="submit"
                    variant="accent"
                    size="md"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Subscribe
                  </Button>
                </form>
              )}
            </div>
          </div>
        </Container>
      </div>

      {/* Main Footer Grid: Contact + 3 Link Columns */}
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Contact Information & Socials */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-ink-inverse-muted)]">
              Contact Studio
            </h3>
            <ul className="space-y-3 text-sm text-[#D7D1C7]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-0.5" />
                <span>{whatsappSettings.pickupLocation}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
                <a
                  href="mailto:hello@kadencegear.com"
                  className="hover:text-white transition-colors"
                >
                  hello@kadencegear.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
                <a
                  href={`tel:+${whatsappSettings.e164Digits}`}
                  className="font-mono text-xs sm:text-sm hover:text-white transition-colors"
                >
                  {whatsappSettings.displayNumber}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366] shrink-0" />
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${whatsappSettings.businessName}, I have a product inquiry.`,
                    whatsappSettings.e164Digits
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs sm:text-sm hover:text-white transition-colors underline decoration-[#25D366]/60 underline-offset-4"
                >
                  WhatsApp Concierge ({whatsappSettings.displayNumber})
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[var(--color-accent)] shrink-0" />
                <span>Mon–Fri · 9:00 AM – 6:00 PM PT</span>
              </li>
            </ul>

            {/* Social Media Links */}
            <div className="pt-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-inverse-muted)] mb-2.5">
                Follow Us
              </p>
              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border-dark)] bg-[var(--color-bg-dark-elevated)] text-[#D7D1C7] hover:border-[var(--color-accent)] hover:text-white transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Link Columns */}
          <div className="sm:col-span-1 lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {FOOTER_LINK_COLUMNS.map((column) => (
              <div key={column.heading}>
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--color-ink-inverse-muted)] mb-4">
                  {column.heading}
                </h3>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(e) => {
                          if (!onNavigate) return;
                          e.preventDefault();
                          onNavigate(link.page, link.sectionId);
                        }}
                        className="text-sm text-[#D7D1C7] hover:text-white transition-colors"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Container>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-[var(--color-border-dark)] bg-[#131210]">
        <Container className="py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--color-ink-inverse-muted)]">
          <p>© {new Date().getFullYear()} Kadence Gear Inc. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]">
            <span>USD ($)</span>
            <span aria-hidden="true">•</span>
            <a
              href="#/privacy-policy"
              onClick={(e) => {
                if (!onNavigate) return;
                e.preventDefault();
                onNavigate('privacy');
              }}
              className="hover:text-white transition-colors"
            >
              Privacy
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="#/terms"
              onClick={(e) => {
                if (!onNavigate) return;
                e.preventDefault();
                onNavigate('terms');
              }}
              className="hover:text-white transition-colors"
            >
              Terms
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="#/shipping-returns"
              onClick={(e) => {
                if (!onNavigate) return;
                e.preventDefault();
                onNavigate('shipping');
              }}
              className="hover:text-white transition-colors"
            >
              Shipping &amp; Returns
            </a>
            {onOpenAdmin && (
              <>
                <span aria-hidden="true">•</span>
                <a
                  href="#/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenAdmin();
                  }}
                  className="text-[var(--color-accent)] hover:text-white transition-colors"
                >
                  Admin Console
                </a>
              </>
            )}
          </div>
        </Container>
      </div>
    </footer>
  );
};
