import React from 'react';
import { ExternalLink, Instagram } from 'lucide-react';
import { Product } from '../../types/store';
import { Button } from '../ui/Button';
import { Container } from '../ui/Container';
import { SectionHeader } from '../ui/SectionHeader';

interface InstagramSectionProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
}

const IG_POSTS = [
  {
    id: 'ig-1',
    image: '/images/headphones-clean.jpg',
    caption: 'Quiet morning acoustic calibration before the Seattle rush.',
    handle: '@kadencegear',
    productId: 'k01-headphones',
  },
  {
    id: 'ig-2',
    image: '/images/keyboard-1.jpg',
    caption: 'Tactile 87 chalk & charcoal keycaps fresh off CNC inspection.',
    handle: '@studio.huy',
    productId: 'tkl87-keyboard',
  },
  {
    id: 'ig-3',
    image: '/images/pack-commuter.jpg',
    caption: 'Rainproof transit test across downtown light rail.',
    handle: '@elena.moves',
    productId: 'transit-pack-20l',
  },
  {
    id: 'ig-4',
    image: '/images/mouse.jpg',
    caption: '58g sculpted magnesium precision and magnetic scroll wheel.',
    handle: '@kadencegear',
    productId: 'm04-mouse',
  },
  {
    id: 'ig-5',
    image: '/images/speaker.jpg',
    caption: 'Resonance Field Speaker warming up oak studio shelving.',
    handle: '@nora.sound',
    productId: 'resonance-speaker',
  },
  {
    id: 'ig-6',
    image: '/images/edc-watch.jpg',
    caption: 'Pocket & flight power stack ready for departure.',
    handle: '@marcus.edc',
    productId: 'field-power-kit',
  },
];

export const InstagramSection: React.FC<InstagramSectionProps> = ({
  products,
  onInspectProduct,
}) => {
  return (
    <section
      id="instagram"
      aria-label="Instagram community showcase"
      className="py-14 sm:py-18 lg:py-22 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]"
    >
      <Container>
        <SectionHeader
          eyebrow="Community Desk Feed"
          title="In the Wild · @kadencegear"
          subtitle="Tag your acoustic setup or daily carry kit with #KadenceStudio to be featured in our monthly gallery."
          rightSlot={
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Instagram className="h-4 w-4 text-[var(--color-accent)]" />}
                rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                Follow @kadencegear
              </Button>
            </a>
          }
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {IG_POSTS.map((post) => {
            const matched = products.find((p) => p.id === post.productId);
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => matched && onInspectProduct(matched)}
                className="group relative aspect-square overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)] text-left cursor-pointer"
              >
                <img
                  src={post.image}
                  alt={post.caption}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181715]/88 via-[#181715]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-3 flex flex-col justify-between text-white">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#E6DFD3]">
                    <Instagram className="h-3 w-3" />
                    {post.handle}
                  </span>
                  <p className="text-[11px] leading-snug line-clamp-3">
                    {post.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
};
