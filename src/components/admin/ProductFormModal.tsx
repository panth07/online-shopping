import React, { useEffect, useState } from 'react';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Product, ProductSwatch } from '../../types/store';
import { processImageUpload, slugifyId } from '../../utils/imageUpload';
import { Button } from '../ui/Button';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
}

const PRESET_STUDIO_IMAGES = [
  { label: 'Headphones Studio', path: '/images/headphones-studio.jpg' },
  { label: 'Mechanical Keyboard', path: '/images/keyboard-1.jpg' },
  { label: 'Commuter Backpack', path: '/images/pack-studio.jpg' },
  { label: 'Wireless Earbuds', path: '/images/earbuds-1.jpg' },
  { label: 'Field Speaker', path: '/images/speaker.jpg' },
  { label: 'Precision Mouse', path: '/images/mouse.jpg' },
  { label: 'Power & EDC Kit', path: '/images/edc-watch.jpg' },
  { label: 'Crossbody Carry', path: '/images/carry-1.jpg' },
];

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  editingProduct,
  onClose,
}) => {
  const { categories, addProduct, updateProduct, uploadProductImage } = useStore();

  const [name, setName] = useState('');
  const [productId, setProductId] = useState('');
  const [sku, setSku] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.id ?? 'audio');
  const [price, setPrice] = useState('149');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stockCount, setStockCount] = useState('18');
  const [inStock, setInStock] = useState(true);
  const [specTag, setSpecTag] = useState('');
  const [badge, setBadge] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/headphones-studio.jpg');
  const [uploadMeta, setUploadMeta] = useState<string | null>(null);
  const [sections, setSections] = useState<Array<'featured' | 'new-arrivals' | 'best-sellers'>>([
    'featured',
  ]);
  const [swatches, setSwatches] = useState<ProductSwatch[]>([
    { name: 'Anodized Obsidian', hex: '#181715' },
  ]);
  const [variantLabel, setVariantLabel] = useState('');
  const [variantOptionsRaw, setVariantOptionsRaw] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setProductId(editingProduct.id);
      setSku(editingProduct.sku);
      setSubtitle(editingProduct.subtitle);
      setCategory(editingProduct.category);
      setPrice(String(editingProduct.price));
      setCompareAtPrice(
        editingProduct.compareAtPrice ? String(editingProduct.compareAtPrice) : ''
      );
      setStockCount(String(editingProduct.stockCount ?? (editingProduct.inStock ? 15 : 0)));
      setInStock(editingProduct.inStock);
      setSpecTag(editingProduct.specTag);
      setBadge(editingProduct.badge ?? '');
      setDescription(editingProduct.description);
      setImage(editingProduct.image);
      setUploadMeta(null);
      setSections(editingProduct.sections);
      setSwatches(
        editingProduct.swatches.length > 0
          ? editingProduct.swatches
          : [{ name: 'Standard', hex: '#181715' }]
      );
      setVariantLabel(editingProduct.variantGroup?.label ?? '');
      setVariantOptionsRaw(
        editingProduct.variantGroup?.options
          .map((o) => (o.priceDelta ? `${o.name}:+${o.priceDelta}` : o.name))
          .join(', ') ?? ''
      );
    } else {
      setName('');
      setProductId('');
      setSku(`KD-NEW-${Math.floor(10 + Math.random() * 89)}`);
      setSubtitle('');
      setCategory(categories[0]?.id ?? 'audio');
      setPrice('179');
      setCompareAtPrice('');
      setStockCount('20');
      setInStock(true);
      setSpecTag('SERIES 04');
      setBadge('New');
      setDescription('');
      setImage('/images/headphones-studio.jpg');
      setUploadMeta(null);
      setSections(['featured', 'new-arrivals']);
      setSwatches([
        { name: 'Anodized Obsidian', hex: '#181715' },
        { name: 'Warm Sand', hex: '#C7BFB2' },
      ]);
      setVariantLabel('Edition');
      setVariantOptionsRaw('Standard, Studio Pro:+25');
    }
    setFormError(null);
  }, [isOpen, editingProduct, categories]);

  if (!isOpen) return null;

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const processed = await processImageUpload(file);
      let storedUrl = processed.dataUrl;
      try {
        storedUrl = await uploadProductImage(
          processed.dataUrl,
          file.name,
          editingProduct?.id
        );
      } catch {
        // Fallback to inline dataUrl if upload endpoint unreachable
      }
      setImage(storedUrl);
      setUploadMeta(
        `${file.name} (${processed.width}×${processed.height}px · ${processed.sizeKb} KB)`
      );
      setFormError(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const toggleSection = (sec: 'featured' | 'new-arrivals' | 'best-sellers') => {
    setSections((prev) =>
      prev.includes(sec) ? prev.filter((s) => s !== sec) : [...prev, sec]
    );
  };

  const handleAddSwatch = () => {
    setSwatches((prev) => [...prev, { name: 'Copper', hex: '#C45C26' }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericCompare = compareAtPrice ? Number(compareAtPrice) : undefined;
    const numericStock = Math.max(0, Math.floor(Number(stockCount) || 0));

    if (!name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('Selling price must be greater than 0.');
      return;
    }
    if (numericCompare !== undefined && numericCompare <= numericPrice) {
      setFormError('Original (Compare-At) price should exceed selling price for a discount.');
      return;
    }

    const resolvedId = editingProduct
      ? editingProduct.id
      : slugifyId(productId || name) || `prod-${Date.now()}`;
    const selectedCat = categories.find((c) => c.id === category);

    const parsedVariants =
      variantLabel.trim() && variantOptionsRaw.trim()
        ? {
            label: variantLabel.trim(),
            options: variantOptionsRaw
              .split(',')
              .map((raw) => raw.trim())
              .filter(Boolean)
              .map((token) => {
                const [optName, deltaStr] = token.split(':');
                const priceDelta = deltaStr ? Number(deltaStr.replace('+', '')) : 0;
                return {
                  name: optName.trim(),
                  priceDelta: Number.isFinite(priceDelta) ? priceDelta : 0,
                };
              }),
          }
        : undefined;

    const payload: Product = {
      id: resolvedId,
      sku: sku.trim() || `KD-${resolvedId.slice(0, 5).toUpperCase()}`,
      name: name.trim(),
      subtitle: subtitle.trim() || 'Precision studio hardware',
      category,
      categoryLabel: selectedCat?.name ?? 'Studio Gear',
      price: Math.round(numericPrice),
      compareAtPrice: numericCompare ? Math.round(numericCompare) : undefined,
      rating: editingProduct?.rating ?? 4.9,
      reviewCount: editingProduct?.reviewCount ?? 1,
      badge: badge.trim() || undefined,
      specTag: specTag.trim() || 'STUDIO SPEC',
      description:
        description.trim() ||
        'Engineered with CNC-milled anodized aluminum and warm architectural restraint.',
      image: image.trim() || '/images/headphones-studio.jpg',
      imageAlt: `${name.trim()} product photograph`,
      swatches: swatches.filter((s) => s.name.trim()),
      variantGroup: parsedVariants,
      sections,
      inStock: numericStock === 0 ? false : inStock,
      stockCount: numericStock,
    };

    setSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
      } else {
        await addProduct(payload);
      }
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={editingProduct ? 'Edit product' : 'Add new product'}
    >
      <div
        className="fixed inset-0 bg-[#181715]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] shadow-[var(--shadow-lg)]">
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-6 h-16 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
              {editingProduct ? `Edit Product — ${editingProduct.name}` : 'Add New Product'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--color-bg-subtle)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {formError && (
            <div
              role="alert"
              className="rounded-[var(--radius-sm)] border border-[var(--color-accent)]/35 bg-[var(--color-accent-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-accent-hover)]"
            >
              {formError}
            </div>
          )}

          {/* Product Image Upload (Step 4.6) */}
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)] mb-3">
              Product Image &amp; Upload
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-4 aspect-[4/3] rounded-[var(--radius-sm)] overflow-hidden bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)]">
                <img
                  src={image}
                  alt="Product preview"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div className="sm:col-span-8 space-y-3">
                <label className="flex items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-4 py-3 text-xs font-medium text-[var(--color-ink-primary)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-soft)]/30 transition-colors cursor-pointer">
                  <Upload className="h-4 w-4 text-[var(--color-accent)]" />
                  <span>
                    {uploadingImage ? 'Uploading to server...' : 'Upload Image File (PNG, JPG, WebP)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="sr-only"
                  />
                </label>

                {uploadMeta && (
                  <p className="font-mono text-[11px] text-[var(--color-success)]">
                    Uploaded: {uploadMeta}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="prod-img-url"
                      className="block text-[11px] text-[var(--color-ink-muted)] mb-1"
                    >
                      Or Image URL / Path
                    </label>
                    <input
                      id="prod-img-url"
                      type="text"
                      value={image.startsWith('data:') ? '' : image}
                      onChange={(e) => {
                        setImage(e.target.value);
                        setUploadMeta(null);
                      }}
                      placeholder="/images/headphones-studio.jpg"
                      className="h-9 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-2.5 text-xs focus:border-[var(--color-accent)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-img-preset"
                      className="block text-[11px] text-[var(--color-ink-muted)] mb-1"
                    >
                      Studio Presets
                    </label>
                    <select
                      id="prod-img-preset"
                      value={PRESET_STUDIO_IMAGES.some((p) => p.path === image) ? image : ''}
                      onChange={(e) => {
                        if (e.target.value) {
                          setImage(e.target.value);
                          setUploadMeta(null);
                        }
                      }}
                      className="h-9 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] px-2.5 text-xs focus:border-[var(--color-accent)] focus:outline-none"
                    >
                      <option value="">Choose studio photo...</option>
                      {PRESET_STUDIO_IMAGES.map((preset) => (
                        <option key={preset.path} value={preset.path}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prod-name"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Product Name <span className="text-[var(--color-accent)]">*</span>
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingProduct && !productId) {
                    // auto-suggested ID stays synced via placeholder
                  }
                }}
                placeholder="K-02 Reference Monitor"
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Category
              </label>
              <select
                id="prod-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prod-id"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Product ID
              </label>
              <input
                id="prod-id"
                type="text"
                disabled={Boolean(editingProduct)}
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder={slugifyId(name) || 'auto-generated-id'}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 font-mono text-xs disabled:opacity-60 focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-sku"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                SKU Code
              </label>
              <input
                id="prod-sku"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="KD-AUD-22"
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 font-mono text-xs focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-subtitle"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Short Subtitle
            </label>
            <input
              id="prod-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Precision planar acoustic studio device"
              className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>

          {/* Pricing, Discount & Stock */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Price ($) <span className="text-[var(--color-accent)]">*</span>
              </label>
              <input
                id="prod-price"
                type="number"
                min="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 font-mono text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-compare"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Compare-At ($)
              </label>
              <input
                id="prod-compare"
                type="number"
                min="0"
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Optional"
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 font-mono text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-stock"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Stock Units
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                value={stockCount}
                onChange={(e) => {
                  const val = e.target.value;
                  setStockCount(val);
                  if (Number(val) === 0) setInStock(false);
                  else if (Number(val) > 0) setInStock(true);
                }}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 font-mono text-sm focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-end">
              <label className="inline-flex items-center gap-2 h-10 px-3 rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="accent-[var(--color-accent)]"
                />
                <span>Available</span>
              </label>
            </div>
          </div>

          {/* Spec Tag, Badge, Sections */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prod-spec"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Spec Tag
              </label>
              <input
                id="prod-spec"
                type="text"
                value={specTag}
                onChange={(e) => setSpecTag(e.target.value)}
                placeholder="USB-C · 40H"
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 font-mono text-xs focus:border-[var(--color-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-badge"
                className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
              >
                Card Badge
              </label>
              <select
                id="prod-badge"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
              >
                <option value="">None</option>
                <option value="Featured">Featured</option>
                <option value="New">New</option>
                <option value="Best Seller">Best Seller</option>
                <option value="Save 15%">Save 15%</option>
                <option value="Limited">Limited</option>
              </select>
            </div>
          </div>

          {/* Placement Sections */}
          <div>
            <p className="text-xs font-medium text-[var(--color-ink-primary)] mb-2">
              Homepage Sections
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'featured', label: 'Featured Hardware' },
                  { id: 'new-arrivals', label: 'New Arrivals' },
                  { id: 'best-sellers', label: 'Best Sellers' },
                ] as const
              ).map((sec) => {
                const active = sections.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--color-bg-dark)] text-white border-[var(--color-bg-dark)]'
                        : 'bg-[var(--color-bg-surface)] text-[var(--color-ink-secondary)] border-[var(--color-border-strong)]'
                    }`}
                  >
                    {sec.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Swatches & Variants */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--color-ink-primary)]">
                  Color Swatches
                </span>
                <button
                  type="button"
                  onClick={handleAddSwatch}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-accent)] cursor-pointer"
                >
                  <Plus className="h-3 w-3" /> Add Swatch
                </button>
              </div>
              <div className="space-y-2">
                {swatches.map((sw, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="color"
                      value={sw.hex}
                      onChange={(e) =>
                        setSwatches((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, hex: e.target.value } : item
                          )
                        )
                      }
                      aria-label="Swatch color"
                      className="h-8 w-9 rounded border border-[var(--color-border-strong)] bg-transparent cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={sw.name}
                      onChange={(e) =>
                        setSwatches((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Finish name"
                      className="h-8 flex-1 rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-2.5 text-xs"
                    />
                    {swatches.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSwatches((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove swatch"
                        className="text-[var(--color-ink-muted)] hover:text-[var(--color-accent)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="prod-var-label"
                className="block text-xs font-medium text-[var(--color-ink-primary)]"
              >
                Variant Group &amp; Options
              </label>
              <input
                id="prod-var-label"
                type="text"
                value={variantLabel}
                onChange={(e) => setVariantLabel(e.target.value)}
                placeholder="Edition (e.g. Switch Profile)"
                className="h-8 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-2.5 text-xs"
              />
              <input
                type="text"
                value={variantOptionsRaw}
                onChange={(e) => setVariantOptionsRaw(e.target.value)}
                placeholder="Standard, Pro:+20"
                className="h-8 w-full rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-2.5 text-xs"
              />
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                Comma-separated. Append `:+20` for price delta.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-desc"
              className="block text-xs font-medium text-[var(--color-ink-primary)] mb-1"
            >
              Description
            </label>
            <textarea
              id="prod-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Materials, engineering specifications, and studio use cases..."
              className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] p-3 text-sm focus:border-[var(--color-accent)] focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving || uploadingImage}
              leftIcon={<ImagePlus className="h-4 w-4" />}
            >
              {saving
                ? 'Saving...'
                : editingProduct
                  ? 'Save Changes'
                  : 'Create Product'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
