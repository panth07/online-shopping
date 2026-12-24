import React from 'react';
import { AppPage } from '../../utils/routes';
import { PolicyLayout, PolicySection } from './PolicyLayout';

interface PrivacyPolicyPageProps {
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

const PRIVACY_SECTIONS: PolicySection[] = [
  {
    id: 'information-collected',
    title: 'Information We Collect',
    paragraphs: [
      'When you browse KADENCE or submit an inquiry through our WhatsApp ordering flow or Contact page, we collect only the details necessary to respond to your inquiry, verify hardware availability, and arrange delivery or studio pickup.',
    ],
    bullets: [
      'Contact Details: Full name, phone/WhatsApp number, and optional email address.',
      'Fulfillment Details: Street address, city, postal code, and optional delivery instructions when Delivery is chosen.',
      'Inquiry & Product Records: Selected product IDs, finishes, editions, quantities, and calculated order estimates.',
    ],
  },
  {
    id: 'how-we-use',
    title: 'How We Use Your Information',
    paragraphs: [
      'Your inquiry information is stored in our studio order database so our team can confirm inventory, coordinate payment and courier dispatch over WhatsApp, and assist with post-purchase warranty or return requests.',
      'We do not sell, rent, or trade customer contact details to third-party data brokers or external advertising networks.',
    ],
  },
  {
    id: 'whatsapp-handoff',
    title: 'WhatsApp Communication & Third-Party Processing',
    paragraphs: [
      'When you choose "Order on WhatsApp", your inquiry summary is generated locally in your browser and opened in WhatsApp (operated by Meta Platforms, Inc.). Once you send that message, your chat is governed by WhatsApp’s own encryption and privacy practices.',
    ],
  },
  {
    id: 'retention-and-rights',
    title: 'Data Retention & Your Rights',
    paragraphs: [
      'We retain inquiry and order records for accounting, customer support, and 2-year hardware warranty verification. You may request access to, correction of, or deletion of your inquiry data at any time.',
    ],
    bullets: [
      'Request a copy or deletion of stored customer inquiries by emailing hello@kadencegear.com.',
      'Include your Inquiry Reference (INQ-...) or phone number so we can locate your record quickly.',
    ],
  },
  {
    id: 'security',
    title: 'Data Security & Storage',
    paragraphs: [
      'Storefront inquiry data is persisted in our local relational database with restricted Admin Console authentication. Never transmit payment card numbers or sensitive passwords directly inside initial WhatsApp inquiry forms.',
    ],
  },
];

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({
  onNavigate,
}) => {
  return (
    <PolicyLayout
      eyebrow="Legal & Privacy"
      title="Privacy Policy"
      subtitle="How KADENCE Gear Inc. collects, stores, and protects customer inquiry information across our storefront and WhatsApp concierge."
      breadcrumbLabel="Privacy Policy"
      lastUpdated="December 2026"
      sections={PRIVACY_SECTIONS}
      onNavigateHome={() => onNavigate('home')}
    />
  );
};
