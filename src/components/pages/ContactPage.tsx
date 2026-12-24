import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AppPage } from '../../utils/routes';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { PageHero } from './PageHero';

interface ContactPageProps {
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

const TOPICS = [
  'Product Recommendation',
  'WhatsApp Order Follow-up',
  'Warranty & Repair Support',
  'Team / Studio Bulk Orders',
];

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const { whatsappSettings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const whatsappContactMessage = `Hello ${whatsappSettings.businessName}, my name is ${
    name.trim() || '[Your Name]'
  }. Topic: ${topic}. ${message.trim() || 'I have a quick question about Kadence hardware.'}`;

  const whatsappHref = buildWhatsAppUrl(
    whatsappContactMessage,
    whatsappSettings.e164Digits
  );

  return (
    <div className="bg-[var(--color-bg-canvas)]">
      <PageHero
        eyebrow="Studio Concierge"
        title="Get in Touch with KADENCE"
        subtitle="Questions about switch profiles, ANC fit, custom studio bundles, or an existing WhatsApp order inquiry? Our Seattle team responds within one business day."
        breadcrumbLabel="Contact Us"
        metaPill="Mon–Fri · 9am–6pm PT"
        onNavigateHome={() => onNavigate('home')}
      />

      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left: Direct Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
                Direct Studio Channels
              </h2>

              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-1" />
                  <div>
                    <p className="font-medium text-[var(--color-ink-primary)]">
                      {whatsappSettings.businessName} Showroom &amp; Pickup
                    </p>
                    <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
                      {whatsappSettings.pickupLocation}
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-1" />
                  <div>
                    <p className="font-medium text-[var(--color-ink-primary)]">
                      Email Support
                    </p>
                    <a
                      href="mailto:hello@kadencegear.com"
                      className="text-xs text-[var(--color-accent)] hover:underline"
                    >
                      hello@kadencegear.com
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-1" />
                  <div>
                    <p className="font-medium text-[var(--color-ink-primary)]">
                      Telephone &amp; Studio Desk
                    </p>
                    <a
                      href={`tel:+${whatsappSettings.e164Digits}`}
                      className="font-mono text-xs text-[var(--color-ink-secondary)] hover:text-[var(--color-ink-primary)]"
                    >
                      {whatsappSettings.displayNumber}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Clock className="h-4 w-4 text-[var(--color-accent)] shrink-0 mt-1" />
                  <div>
                    <p className="font-medium text-[var(--color-ink-primary)]">
                      Studio Hours
                    </p>
                    <p className="text-xs text-[var(--color-ink-secondary)] mt-0.5">
                      Monday – Friday · 9:00 AM – 6:00 PM PT
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Instant WhatsApp Concierge Card */}
            <div className="rounded-[var(--radius-md)] border border-[#1D7A4C]/25 bg-[#1D7A4C]/8 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#1D7A4C]">
                <WhatsAppIcon className="h-5 w-5" />
                <h3 className="font-display text-base font-semibold text-[var(--color-ink-primary)]">
                  Chat Directly on WhatsApp
                </h3>
              </div>
              <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed">
                Need live stock confirmation or faster help with an inquiry reference?
                Message our team directly on {whatsappSettings.displayNumber}.
              </p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block"
              >
                <Button
                  variant="whatsapp"
                  size="md"
                  leftIcon={<WhatsAppIcon className="h-4 w-4" />}
                  rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  Open WhatsApp Concierge
                </Button>
              </a>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 sm:p-8">
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--color-ink-primary)]">
                Send Us a Message
              </h2>
              <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)]">
                Fill out the form below or pre-fill your question directly into WhatsApp.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-6 space-y-3">
                  <div className="flex items-center gap-2 text-[var(--color-success)]">
                    <CheckCircle2 className="h-5 w-5" />
                    <h3 className="font-display text-base font-semibold">
                      Message Received
                    </h3>
                  </div>
                  <p className="text-sm text-[var(--color-ink-secondary)]">
                    Thank you, <strong className="text-[var(--color-ink-primary)]">{name}</strong>.
                    Our studio support desk will reply to{' '}
                    <span className="font-mono">{email}</span> shortly regarding{' '}
                    <strong>{topic}</strong>.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage('');
                    }}
                  >
                    Send Another Note
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
                      >
                        Your Name <span className="text-[var(--color-accent)]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
                      >
                        Email Address <span className="text-[var(--color-accent)]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@studio.com"
                        className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-3.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
                    >
                      Message <span className="text-[var(--color-accent)]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us what gear you're considering or include your INQ- reference..."
                      className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] p-3.5 text-sm focus:border-[var(--color-accent)] focus:outline-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      leftIcon={<Send className="h-4 w-4" />}
                    >
                      Submit Message
                    </Button>

                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                      <Button
                        variant="outline"
                        size="lg"
                        leftIcon={<WhatsAppIcon className="h-4 w-4 text-[#1D7A4C]" />}
                      >
                        Send via WhatsApp Instead
                      </Button>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};
