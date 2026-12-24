import React, { useState } from 'react';
import { FolderPlus, Pencil, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CategoryItem } from '../../types/store';
import { processImageUpload, slugifyId } from '../../utils/imageUpload';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const CategoriesTab: React.FC = () => {
  const { categories, addCategory, updateCategory, deleteCategory, uploadProductImage } = useStore();

  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [catId, setCatId] = useState('');
  const [tagline, setTagline] = useState('');
  const [image, setImage] = useState('/images/headphones-studio.jpg');
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCatId('');
    setTagline('');
    setImage('/images/workspace-1.jpg');
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (cat: CategoryItem) => {
    setEditing(cat);
    setName(cat.name);
    setCatId(cat.id);
    setTagline(cat.tagline);
    setImage(cat.image);
    setError(null);
    setFormOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const processed = await processImageUpload(file, 800);
      let storedUrl = processed.dataUrl;
      try {
        storedUrl = await uploadProductImage(processed.dataUrl, file.name);
      } catch {
        // Fallback to inline dataUrl
      }
      setImage(storedUrl);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    const resolvedId = editing ? editing.id : slugifyId(catId || name);
    if (!resolvedId) {
      setError('Please provide a valid category ID.');
      return;
    }

    if (!editing && categories.some((c) => c.id === resolvedId)) {
      setError(`Category ID "${resolvedId}" already exists.`);
      return;
    }

    const payload = {
      id: resolvedId,
      name: name.trim(),
      tagline: tagline.trim() || 'Curated studio instruments',
      image: image.trim() || '/images/workspace-1.jpg',
      imageAlt: `${name.trim()} category showcase`,
    };

    try {
      if (editing) {
        await updateCategory(editing.id, payload);
      } else {
        await addCategory(payload);
      }
      setFormOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold text-[var(--color-ink-primary)]">
            Storefront Categories ({categories.length})
          </h3>
          <p className="text-xs text-[var(--color-ink-secondary)]">
            Categories automatically sync with the homepage grid and product filter tabs.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<FolderPlus className="h-4 w-4" />}
          onClick={openCreate}
        >
          Add Category
        </Button>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col sm:flex-row gap-4 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4"
          >
            <img
              src={cat.image}
              alt={cat.imageAlt}
              className="h-28 w-full sm:w-28 rounded-[var(--radius-sm)] object-cover bg-[var(--color-bg-subtle)] shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                    ID: {cat.id}
                  </span>
                  <Badge tone="neutral">{cat.productCount} Products</Badge>
                </div>
                <h4 className="mt-1 font-display text-base font-semibold text-[var(--color-ink-primary)]">
                  {cat.name}
                </h4>
                <p className="mt-0.5 text-xs text-[var(--color-ink-secondary)] line-clamp-2">
                  {cat.tagline}
                </p>
              </div>

              <div className="mt-3 pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-end gap-2">
                {confirmDeleteId === cat.id ? (
                  <>
                    <span className="text-[11px] text-[var(--color-accent)] mr-auto">
                      {cat.productCount > 0
                        ? `Has ${cat.productCount} products`
                        : 'Confirm delete?'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        deleteCategory(cat.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-[var(--radius-xs)] bg-[var(--color-accent)] px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-[var(--radius-xs)] border border-[var(--color-border-strong)] px-2 py-1 text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Pencil className="h-3.5 w-3.5" />}
                      onClick={() => openEdit(cat)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => setConfirmDeleteId(cat.id)}
                    >
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Category Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editing ? 'Edit category' : 'Add category'}
        >
          <div
            className="fixed inset-0 bg-[#181715]/55 backdrop-blur-xs"
            onClick={() => setFormOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-[var(--radius-lg)] bg-[var(--color-bg-canvas)] border border-[var(--color-border-strong)] shadow-[var(--shadow-lg)] overflow-hidden">
            <div className="flex items-center justify-between px-5 h-14 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
              <h3 className="font-display text-base font-semibold">
                {editing ? `Edit Category — ${editing.name}` : 'New Category'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close category modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--color-bg-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {error && (
                <p className="rounded-[var(--radius-sm)] bg-[var(--color-accent-soft)] px-3 py-2 text-xs text-[var(--color-accent-hover)]">
                  {error}
                </p>
              )}

              <div>
                <label
                  htmlFor="cat-name"
                  className="block text-xs font-medium mb-1"
                >
                  Category Name <span className="text-[var(--color-accent)]">*</span>
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Modular Lighting"
                  className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="cat-id" className="block text-xs font-medium mb-1">
                  Category Slug ID
                </label>
                <input
                  id="cat-id"
                  type="text"
                  disabled={Boolean(editing)}
                  value={catId}
                  onChange={(e) => setCatId(e.target.value)}
                  placeholder={slugifyId(name) || 'modular-lighting'}
                  className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 font-mono text-xs disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="cat-tagline"
                  className="block text-xs font-medium mb-1"
                >
                  Tagline
                </label>
                <input
                  id="cat-tagline"
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Anodized task bars & warm desk lamps"
                  className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-sm"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium">Category Image</span>
                <div className="flex items-center gap-3">
                  <img
                    src={image}
                    alt="Category preview"
                    className="h-16 w-16 rounded-[var(--radius-xs)] object-cover bg-[var(--color-bg-subtle)] shrink-0"
                  />
                  <label className="flex-1 inline-flex items-center justify-center gap-2 h-10 rounded-[var(--radius-sm)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] px-3 text-xs font-medium cursor-pointer hover:border-[var(--color-accent)]">
                    <Upload className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                    <span>Upload Cover Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <Button variant="outline" onClick={() => setFormOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  {editing ? 'Save Category' : 'Create Category'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
