import { useEffect } from 'react';
import { Product } from '../types/store';
import { AppPage } from './routes';

const PAGE_META: Record<AppPage, { title: string; description: string }> = {
  home: {
    title: 'KADENCE — Precision Audio, Desk Instruments & Everyday Carry',
    description:
      'Engineered wireless ANC headphones, mechanical desk instruments, and weatherproof everyday carry designed with anodized aluminum and warm architectural restraint.',
  },
  about: {
    title: 'About Us | KADENCE Seattle Design Lab',
    description:
      'Learn about KADENCE industrial design philosophy, neutral studio acoustic tuning, and modular 6063 CNC aluminum hardware.',
  },
  contact: {
    title: 'Contact Studio | KADENCE Support & WhatsApp Concierge',
    description:
      'Reach the KADENCE Seattle showroom and support desk via contact form, email, telephone, or direct WhatsApp concierge.',
  },
  faq: {
    title: 'Frequently Asked Questions | KADENCE',
    description:
      'Answers on WhatsApp order inquiries, shipping rates, 30-day desk trials, switch profiles, and 2-year hardware warranty.',
  },
  privacy: {
    title: 'Privacy Policy | KADENCE',
    description:
      'How KADENCE Gear Inc. collects, stores, and safeguards customer contact and inquiry records.',
  },
  terms: {
    title: 'Terms & Conditions | KADENCE',
    description:
      'Terms governing KADENCE storefront use, WhatsApp order confirmation, pricing accuracy, and 2-year hardware warranty.',
  },
  shipping: {
    title: 'Shipping & Return Policy | KADENCE',
    description:
      'Express shipping thresholds, Seattle studio pickup, 30-day desk trial returns, and exchange processing.',
  },
  admin: {
    title: 'Admin Console | KADENCE Studio Operations',
    description: 'Manage Kadence products, categories, pricing, stock, inquiries, and WhatsApp configuration.',
  },
  'not-found': {
    title: '404 — Page Not Found | KADENCE',
    description: 'The requested KADENCE page could not be found.',
  },
};

function setMetaTag(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function usePageSeo(activePage: AppPage, activeProduct: Product | null) {
  useEffect(() => {
    const meta = activeProduct
      ? {
          title: `${activeProduct.name} ($${activeProduct.price}) | KADENCE`,
          description: `${activeProduct.subtitle} — ${activeProduct.description}`,
        }
      : PAGE_META[activePage];

    document.title = meta.title;
    setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMetaTag(
      'meta[property="og:description"]',
      'property',
      'og:description',
      meta.description
    );
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', window.location.href);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMetaTag(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      meta.description
    );
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute(
        'href',
        `${window.location.origin}${window.location.pathname}`
      );
    }

    const existingLd = document.getElementById('kadence-dynamic-jsonld');
    const script = existingLd || document.createElement('script');
    script.id = 'kadence-dynamic-jsonld';
    script.setAttribute('type', 'application/ld+json');

    const schema = activeProduct
      ? {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: activeProduct.name,
          sku: activeProduct.sku,
          description: activeProduct.description,
          category: activeProduct.categoryLabel,
          brand: { '@type': 'Brand', name: 'KADENCE' },
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: activeProduct.price,
            availability: activeProduct.inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: activeProduct.rating,
            reviewCount: activeProduct.reviewCount,
          },
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: 'KADENCE Studio',
          description: meta.description,
          url: window.location.origin,
          email: 'hello@kadencegear.com',
        };

    script.textContent = JSON.stringify(schema);
    if (!existingLd) document.head.appendChild(script);
  }, [activePage, activeProduct]);
}
