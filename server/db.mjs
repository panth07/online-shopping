import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_SETTINGS } from './seedData.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLATFORM_VOLUME_DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH?.trim() || '';
export const HAS_PERSISTENT_STORAGE = Boolean(
  process.env.KADENCE_DATA_DIR || PLATFORM_VOLUME_DIR
);
export const DATA_DIR = process.env.KADENCE_DATA_DIR
  ? path.resolve(process.env.KADENCE_DATA_DIR)
  : PLATFORM_VOLUME_DIR
    ? path.join(path.resolve(PLATFORM_VOLUME_DIR), 'db')
    : path.join(__dirname, 'data');
export const UPLOADS_DIR = process.env.KADENCE_UPLOADS_DIR
  ? path.resolve(process.env.KADENCE_UPLOADS_DIR)
  : PLATFORM_VOLUME_DIR
    ? path.join(path.resolve(PLATFORM_VOLUME_DIR), 'uploads')
    : path.join(__dirname, 'uploads');
export const DB_PATH = path.join(DATA_DIR, 'kadence.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT NOT NULL,
    image TEXT NOT NULL,
    image_alt TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT NOT NULL,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    category TEXT NOT NULL,
    category_label TEXT NOT NULL,
    price INTEGER NOT NULL,
    compare_at_price INTEGER,
    rating REAL NOT NULL DEFAULT 4.9,
    review_count INTEGER NOT NULL DEFAULT 1,
    badge TEXT,
    spec_tag TEXT NOT NULL,
    description TEXT NOT NULL,
    image TEXT NOT NULL,
    image_alt TEXT NOT NULL,
    swatches_json TEXT NOT NULL,
    variant_group_json TEXT,
    sections_json TEXT NOT NULL,
    in_stock INTEGER NOT NULL DEFAULT 1,
    stock_count INTEGER NOT NULL DEFAULT 10,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS product_images (
    id TEXT PRIMARY KEY,
    product_id TEXT REFERENCES products(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    url TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    is_primary INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS store_settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customer_inquiries (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    fulfillment_method TEXT NOT NULL,
    street_address TEXT,
    city TEXT,
    postal_code TEXT,
    delivery_notes TEXT,
    total_quantity INTEGER NOT NULL,
    subtotal INTEGER NOT NULL,
    shipping_fee INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    whatsapp_number TEXT NOT NULL,
    whatsapp_message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_whatsapp_confirmation',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS order_inquiry_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    inquiry_id TEXT NOT NULL REFERENCES customer_inquiries(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    sku TEXT NOT NULL,
    product_name TEXT NOT NULL,
    selected_color TEXT NOT NULL,
    variant_label TEXT,
    selected_variant TEXT,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    line_total INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS product_reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL,
    rating INTEGER NOT NULL,
    title TEXT NOT NULL,
    comment TEXT NOT NULL,
    verified_purchase INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
`);

function mapProductRow(row) {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category,
    categoryLabel: row.category_label,
    price: row.price,
    compareAtPrice: row.compare_at_price ?? undefined,
    rating: row.rating,
    reviewCount: row.review_count,
    badge: row.badge ?? undefined,
    specTag: row.spec_tag,
    description: row.description,
    image: row.image,
    imageAlt: row.image_alt,
    swatches: JSON.parse(row.swatches_json || '[]'),
    variantGroup: row.variant_group_json
      ? JSON.parse(row.variant_group_json)
      : undefined,
    sections: JSON.parse(row.sections_json || '[]'),
    inStock: Boolean(row.in_stock),
    stockCount: row.stock_count,
  };
}

export function seedDatabase({ forceReset = false } = {}) {
  const now = new Date().toISOString();

  if (forceReset) {
    db.exec(`
      DELETE FROM order_inquiry_items;
      DELETE FROM customer_inquiries;
      DELETE FROM product_images;
      DELETE FROM products;
      DELETE FROM categories;
      DELETE FROM store_settings;
    `);
  }

  const catCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  const prodCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  const settingsRow = db
    .prepare('SELECT value_json FROM store_settings WHERE key = ?')
    .get('whatsapp');

  const insertCategory = db.prepare(`
    INSERT INTO categories (id, name, tagline, image, image_alt, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertProduct = db.prepare(`
    INSERT INTO products (
      id, sku, name, subtitle, category, category_label, price, compare_at_price,
      rating, review_count, badge, spec_tag, description, image, image_alt,
      swatches_json, variant_group_json, sections_json, in_stock, stock_count,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertImage = db.prepare(`
    INSERT INTO product_images (
      id, product_id, filename, mime_type, size_bytes, url, storage_path, is_primary, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    if (catCount === 0) {
      for (const cat of SEED_CATEGORIES) {
        insertCategory.run(
          cat.id,
          cat.name,
          cat.tagline,
          cat.image,
          cat.imageAlt,
          now,
          now
        );
      }
    }

    if (prodCount === 0) {
      for (const prod of SEED_PRODUCTS) {
        insertProduct.run(
          prod.id,
          prod.sku,
          prod.name,
          prod.subtitle,
          prod.category,
          prod.categoryLabel,
          prod.price,
          prod.compareAtPrice ?? null,
          prod.rating,
          prod.reviewCount,
          prod.badge ?? null,
          prod.specTag,
          prod.description,
          prod.image,
          prod.imageAlt,
          JSON.stringify(prod.swatches ?? []),
          prod.variantGroup ? JSON.stringify(prod.variantGroup) : null,
          JSON.stringify(prod.sections ?? []),
          prod.inStock ? 1 : 0,
          prod.stockCount ?? 10,
          now,
          now
        );

        insertImage.run(
          `img-${prod.id}`,
          prod.id,
          path.basename(prod.image),
          'image/jpeg',
          0,
          prod.image,
          prod.image,
          1,
          now
        );
      }
    }

    if (!settingsRow) {
      db.prepare(`
        INSERT INTO store_settings (key, value_json, updated_at)
        VALUES (?, ?, ?)
      `).run('whatsapp', JSON.stringify(SEED_SETTINGS), now);
    }

    const reviewCount = db
      .prepare('SELECT COUNT(*) AS count FROM product_reviews')
      .get().count;
    if (reviewCount === 0) {
      const insertReview = db.prepare(`
        INSERT INTO product_reviews (
          id, product_id, author_name, author_role, rating, title, comment, verified_purchase, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const seedReviews = [
        [
          'rev-k01-1',
          'k01-headphones',
          'Daniel Cho',
          'Mastering Engineer, Portland',
          5,
          'Zero listening fatigue across 6-hour sessions',
          'The neutral planar presentation reveals vocal sibilance without sounding sterile, and the 48dB ANC drops studio HVAC hum completely.',
          1,
          now,
        ],
        [
          'rev-k01-2',
          'k01-headphones',
          'Nadia Okafor',
          'Product Architect',
          5,
          'Machined yokes feel built for a decade',
          'Switched to the balanced 4.4mm edition—imaging and build weight feel far more refined than plastic flagship headphones.',
          1,
          now,
        ],
        [
          'rev-tkl87-1',
          'tkl87-keyboard',
          'Marcus Vance',
          'Staff Systems Engineer',
          5,
          'Deep acoustic thock straight out of the box',
          'Zero hollow ping on the aluminum chassis. Hot-swap sockets let me drop Silent Olive switches into the modifiers cleanly.',
          1,
          now,
        ],
        [
          'rev-transit-1',
          'transit-pack-20l',
          'Elena Rostova',
          'Industrial Designer',
          5,
          'Stood up to Seattle rain without a drop inside',
          'The suspended 16-inch laptop vault and Fidlock straps make train commutes effortless.',
          1,
          now,
        ],
      ];
      for (const r of seedReviews) {
        insertReview.run(...r);
      }
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getAllProducts() {
  const rows = db
    .prepare('SELECT * FROM products ORDER BY created_at DESC, rowid ASC')
    .all();
  return rows.map(mapProductRow);
}

export function getProductById(id) {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  return row ? mapProductRow(row) : null;
}

export function getAllCategories() {
  const catRows = db.prepare('SELECT * FROM categories ORDER BY rowid ASC').all();
  const countRows = db
    .prepare('SELECT category, COUNT(*) AS cnt FROM products GROUP BY category')
    .all();
  const countMap = new Map(countRows.map((r) => [r.category, r.cnt]));

  return catRows.map((row) => ({
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    productCount: countMap.get(row.id) ?? 0,
    image: row.image,
    imageAlt: row.image_alt,
  }));
}

export function getWhatsappSettings() {
  const row = db
    .prepare('SELECT value_json FROM store_settings WHERE key = ?')
    .get('whatsapp');
  return row ? JSON.parse(row.value_json) : { ...SEED_SETTINGS };
}

export function saveUploadedImageRecord({ productId = null, filename, mimeType, sizeBytes, url, storagePath }) {
  const id = `img-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO product_images (
      id, product_id, filename, mime_type, size_bytes, url, storage_path, is_primary, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, productId, filename, mimeType, sizeBytes, url, storagePath, 1, now);
  return id;
}

export function linkProductPrimaryImage(productId, url) {
  const existing = db
    .prepare('SELECT id FROM product_images WHERE url = ? LIMIT 1')
    .get(url);
  if (existing) {
    db.prepare('UPDATE product_images SET product_id = ?, is_primary = 1 WHERE id = ?').run(
      productId,
      existing.id
    );
    return;
  }
  saveUploadedImageRecord({
    productId,
    filename: path.basename(url.split('?')[0]) || `${productId}.jpg`,
    mimeType: 'image/jpeg',
    sizeBytes: 0,
    url,
    storagePath: url,
  });
}

export function getAllInquiries() {
  const inquiries = db
    .prepare('SELECT * FROM customer_inquiries ORDER BY created_at DESC')
    .all();
  const items = db
    .prepare('SELECT * FROM order_inquiry_items ORDER BY id ASC')
    .all();

  const itemsByInquiry = new Map();
  for (const item of items) {
    const arr = itemsByInquiry.get(item.inquiry_id) ?? [];
    arr.push({
      id: item.id,
      productId: item.product_id,
      sku: item.sku,
      name: item.product_name,
      selectedColor: item.selected_color,
      variantLabel: item.variant_label ?? undefined,
      selectedVariant: item.selected_variant ?? undefined,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      lineTotal: item.line_total,
    });
    itemsByInquiry.set(item.inquiry_id, arr);
  }

  return inquiries.map((row) => ({
    id: row.id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email ?? '',
    fulfillmentMethod: row.fulfillment_method,
    streetAddress: row.street_address ?? '',
    city: row.city ?? '',
    postalCode: row.postal_code ?? '',
    deliveryNotes: row.delivery_notes ?? '',
    totalQuantity: row.total_quantity,
    subtotal: row.subtotal,
    shippingFee: row.shipping_fee,
    totalAmount: row.total_amount,
    whatsappNumber: row.whatsapp_number,
    whatsappMessage: row.whatsapp_message,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: itemsByInquiry.get(row.id) ?? [],
  }));
}

export function getDatabaseStats() {
  return {
    products: db.prepare('SELECT COUNT(*) AS c FROM products').get().c,
    categories: db.prepare('SELECT COUNT(*) AS c FROM categories').get().c,
    images: db.prepare('SELECT COUNT(*) AS c FROM product_images').get().c,
    inquiries: db.prepare('SELECT COUNT(*) AS c FROM customer_inquiries').get().c,
    reviews: db.prepare('SELECT COUNT(*) AS c FROM product_reviews').get().c,
  };
}

export function getReviewsByProductId(productId) {
  return db
    .prepare(
      'SELECT * FROM product_reviews WHERE product_id = ? ORDER BY created_at DESC'
    )
    .all(productId)
    .map((row) => ({
      id: row.id,
      productId: row.product_id,
      authorName: row.author_name,
      authorRole: row.author_role,
      rating: row.rating,
      title: row.title,
      comment: row.comment,
      verifiedPurchase: Boolean(row.verified_purchase),
      createdAt: row.created_at,
    }));
}

export function addProductReview({
  productId,
  authorName,
  authorRole,
  rating,
  title,
  comment,
}) {
  const id = `rev-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const clampedRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

  db.exec('BEGIN');
  try {
    db.prepare(`
      INSERT INTO product_reviews (
        id, product_id, author_name, author_role, rating, title, comment, verified_purchase, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      productId,
      authorName.trim(),
      authorRole.trim() || 'Verified Customer',
      clampedRating,
      title.trim(),
      comment.trim(),
      1,
      now
    );

    // Recalculate rating & review count cleanly incorporating seeded baseline
    const stats = db
      .prepare(
        'SELECT COUNT(*) AS cnt, AVG(rating) AS avgRating FROM product_reviews WHERE product_id = ?'
      )
      .get(productId);
    const product = getProductById(productId);
    if (product && stats.cnt > 0) {
      const nextCount = product.reviewCount + 1;
      const weightedAvg =
        (product.rating * product.reviewCount + clampedRating) / nextCount;
      const roundedRating = Math.round(weightedAvg * 10) / 10;
      db.prepare(
        'UPDATE products SET rating = ?, review_count = ?, updated_at = ? WHERE id = ?'
      ).run(roundedRating, nextCount, now, productId);
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return {
    review: getReviewsByProductId(productId).find((r) => r.id === id),
    reviews: getReviewsByProductId(productId),
    product: getProductById(productId),
  };
}
