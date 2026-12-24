import React from 'react';
import { useStore } from '../../context/StoreContext';
import { AppPage } from '../../utils/routes';
import { PolicyLayout, PolicySection } from './PolicyLayout';

interface TermsPageProps {
  onNavigate: (page: AppPage, sectionId?: string) => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onNavigate }) => {
  const { whatsappSettings } = useStore();

  const sections: PolicySection[] = [
    {
      id: 'acceptance',
      title: 'Acceptance of Terms',
      paragraphs: [
        `By accessing the KADENCE storefront operated by Kadence Gear Inc. ("${whatsappSettings.businessName}", "we", "our"), you agree to be bound by these Terms and Conditions and our accompanying Privacy and Shipping Policies.`,
      ],
    },
    {
      id: 'whatsapp-inquiries',
      title: 'WhatsApp Inquiries & Order Confirmation',
      paragraphs: [
        'Submitting the Order on WhatsApp form or opening a pre-filled WhatsApp chat constitutes a product inquiry—not a confirmed or binding purchase order.',
        `Actual order confirmation happens exclusively when ${whatsappSettings.businessName} reviews your inquiry, verifies current stock and pricing, and sends explicit confirmation along with payment instructions inside WhatsApp.`,
      ],
      bullets: [
        'Displayed totals are good-faith estimates based on current catalog prices, selected variations, and standard shipping rules.',
        'We reserve the right to adjust availability or decline an inquiry prior to explicit confirmation.',
      ],
    },
    {
      id: 'pricing-and-availability',
      title: 'Product Descriptions, Variations & Pricing',
      paragraphs: [
        'All prices are listed in USD ($) unless noted otherwise. Variations such as custom switch profiles, balanced DAC cables, or expanded pack capacities may carry additional unit pricing as displayed before inquiry submission.',
        'Items marked "Out of Stock" are temporarily unavailable for Bag addition and WhatsApp ordering until restocked.',
      ],
    },
    {
      id: 'warranty',
      title: '2-Year Limited Hardware Warranty',
      paragraphs: [
        'Every Kadence hardware instrument includes a 2-year limited warranty covering defects in materials, CNC metalwork, acoustic drivers, mechanical PCBs, and stitching under normal personal or studio use.',
      ],
      bullets: [
        'Excludes accidental physical drops, liquid submersion beyond rated IP limits, or unauthorized internal modifications.',
        'Provide your Inquiry Reference ID (INQ-...) or proof of purchase when contacting hello@kadencegear.com.',
      ],
    },
    {
      id: 'intellectual-property',
      title: 'Intellectual Property & Governing Law',
      paragraphs: [
        'All Kadence brand marks, industrial designs, product names, photography, and storefront UI assets remain the property of Kadence Gear Inc. These terms are governed by the laws of the State of Washington, USA.',
      ],
    },
  ];

  return (
    <PolicyLayout
      eyebrow="Legal & Terms"
      title="Terms & Conditions"
      subtitle="Clear guidelines governing product inquiries, WhatsApp order confirmation, pricing accuracy, and our 2-year hardware warranty."
      breadcrumbLabel="Terms & Conditions"
      lastUpdated="December 2026"
      sections={sections}
      onNavigateHome={() => onNavigate('home')}
    />
  );
};
