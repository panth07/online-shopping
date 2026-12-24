import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  UPLOADS_DIR,
  addProductReview,
  db,
  getAllCategories,
  getAllInquiries,
  getAllProducts,
  getDatabaseStats,
  getProductById,
  getReviewsByProductId,
  getWhatsappSettings,
  linkProductPrimaryImage,
  saveUploadedImageRecord,
  seedDatabase,
} from './db.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

// Load .env if present
try {
  const envPath = path.join(ROOT_DIR, '.env');
  if (fs.existsSync(envPath)) {
    const rawEnv = fs.readFileSync(envPath, 'utf8');
    for (const line of rawEnv.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
} catch {
  // Ignore .env parse errors
}

const PORT = Number(process.env.PORT || process.env.API_PORT || 4000);
const HOST =
  process.env.HOST ||
  (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL ||
  process.env.VITE_ADMIN_EMAIL ||
  'admin@kadencegear.com'
).trim();
const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD ||
  process.env.VITE_ADMIN_PASSWORD ||
  'kadence2026';
const DEFAULT_AUTH_SECRET = 'kadence-local-studio-secret-2026';
const AUTH_SECRET = process.env.ADMIN_AUTH_SECRET || DEFAULT_AUTH_SECRET;

seedDatabase();

function createAdminToken(email) {
  const payload = Buffer.from(
    JSON.stringify({ email, iat: Date.now() })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  if (!token || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(payload)
    .digest('base64url');
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  return next();
}

function sanitizeDigits(raw = '') {
  return String(raw).replace(/\D/g, '');
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));
app.use('/uploads', (_req, res) => {
  res.status(404).json({ error: 'Uploaded file not found.' });
});

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET,POST,PUT,PATCH,DELETE,OPTIONS'
  );
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});

// Health & Database Stats
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: 'sqlite',
    engine: 'node:sqlite',
    persistentStorage: Boolean(
      process.env.KADENCE_DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH
    ),
    dbPath:
      process.env.KADENCE_DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH
        ? 'volume/db/kadence.db'
        : 'server/data/kadence.db',
    stats: getDatabaseStats(),
  });
});

// Initial Storefront Bootstrap
app.get('/api/store', (_req, res) => {
  res.json({
    products: getAllProducts(),
    categories: getAllCategories(),
    whatsappSettings: getWhatsappSettings(),
    stats: getDatabaseStats(),
  });
});

// Admin Auth
app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (email === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    return res.json({
      authenticated: true,
      email: ADMIN_EMAIL,
      token: createAdminToken(ADMIN_EMAIL),
    });
  }
  return res.status(401).json({ error: 'Invalid admin email or password.' });
});

// Image Upload to Disk + SQLite product_images table (Step 5.4)
app.post('/api/uploads', requireAdmin, (req, res) => {
  const { filename = 'upload.jpg', dataUrl, productId = null } = req.body || {};
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return res.status(400).json({ error: 'Valid base64 image dataUrl is required.' });
  }

  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    return res.status(400).json({ error: 'Unsupported image encoding format.' });
  }

  const mimeType = match[1];
  const base64Data = match[2];
  const buffer = Buffer.from(base64Data, 'base64');

  const extMap = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/svg+xml': 'svg',
  };
  const ext = extMap[mimeType] || 'jpg';
  const baseSafe = path
    .basename(filename, path.extname(filename))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'product';
  const uniqueName = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}-${baseSafe}.${ext}`;
  const fullPath = path.join(UPLOADS_DIR, uniqueName);
  const publicUrl = `/uploads/${uniqueName}`;

  fs.writeFileSync(fullPath, buffer);
  const imageId = saveUploadedImageRecord({
    productId,
    filename: uniqueName,
    mimeType,
    sizeBytes: buffer.length,
    url: publicUrl,
    storagePath: fullPath,
  });

  return res.status(201).json({
    id: imageId,
    url: publicUrl,
    filename: uniqueName,
    sizeBytes: buffer.length,
  });
});

// Products CRUD (Steps 5.3 & 5.5)
app.get('/api/products', (_req, res) => {
  res.json({ products: getAllProducts() });
});

// Product Reviews (Step 7.2)
app.get('/api/products/:id/reviews', (req, res) => {
  const { id } = req.params;
  if (!getProductById(id)) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  return res.json({ reviews: getReviewsByProductId(id) });
});

app.post('/api/products/:id/reviews', (req, res) => {
  const { id } = req.params;
  if (!getProductById(id)) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  const { authorName = '', authorRole = '', rating = 5, title = '', comment = '' } =
    req.body || {};
  if (!String(authorName).trim() || !String(title).trim() || !String(comment).trim()) {
    return res
      .status(400)
      .json({ error: 'Name, review headline, and comment are required.' });
  }

  const result = addProductReview({
    productId: id,
    authorName: String(authorName),
    authorRole: String(authorRole),
    rating: Number(rating),
    title: String(title),
    comment: String(comment),
  });

  return res.status(201).json(result);
});

app.post('/api/products', requireAdmin, (req, res) => {
  const p = req.body;
  if (!p?.id || !p?.name || typeof p?.price !== 'number') {
    return res.status(400).json({ error: 'Product id, name, and numeric price are required.' });
  }

  const existing = getProductById(p.id);
  if (existing) {
    return res.status(409).json({ error: `Product ID "${p.id}" already exists.` });
  }

  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO products (
      id, sku, name, subtitle, category, category_label, price, compare_at_price,
      rating, review_count, badge, spec_tag, description, image, image_alt,
      swatches_json, variant_group_json, sections_json, in_stock, stock_count,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    p.id,
    p.sku || `KD-${p.id.slice(0, 5).toUpperCase()}`,
    p.name,
    p.subtitle || '',
    p.category || 'audio',
    p.categoryLabel || 'Studio Gear',
    Math.round(p.price),
    typeof p.compareAtPrice === 'number' ? Math.round(p.compareAtPrice) : null,
    p.rating ?? 4.9,
    p.reviewCount ?? 1,
    p.badge ?? null,
    p.specTag || 'STUDIO SPEC',
    p.description || '',
    p.image || '/images/headphones-studio.jpg',
    p.imageAlt || `${p.name} product photograph`,
    JSON.stringify(p.swatches ?? []),
    p.variantGroup ? JSON.stringify(p.variantGroup) : null,
    JSON.stringify(p.sections ?? []),
    p.inStock ? 1 : 0,
    typeof p.stockCount === 'number' ? p.stockCount : 10,
    now,
    now
  );

  if (p.image) {
    linkProductPrimaryImage(p.id, p.image);
  }

  return res.status(201).json({
    product: getProductById(p.id),
    categories: getAllCategories(),
  });
});

app.put('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const existing = getProductById(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const merged = { ...existing, ...req.body, id };
  if ('compareAtPrice' in req.body && req.body.compareAtPrice === undefined) {
    merged.compareAtPrice = undefined;
  }
  if ('badge' in req.body && !req.body.badge) {
    merged.badge = undefined;
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE products SET
      sku = ?, name = ?, subtitle = ?, category = ?, category_label = ?,
      price = ?, compare_at_price = ?, rating = ?, review_count = ?, badge = ?,
      spec_tag = ?, description = ?, image = ?, image_alt = ?,
      swatches_json = ?, variant_group_json = ?, sections_json = ?,
      in_stock = ?, stock_count = ?, updated_at = ?
    WHERE id = ?
  `).run(
    merged.sku,
    merged.name,
    merged.subtitle,
    merged.category,
    merged.categoryLabel,
    Math.round(merged.price),
    typeof merged.compareAtPrice === 'number'
      ? Math.round(merged.compareAtPrice)
      : null,
    merged.rating,
    merged.reviewCount,
    merged.badge ?? null,
    merged.specTag,
    merged.description,
    merged.image,
    merged.imageAlt,
    JSON.stringify(merged.swatches ?? []),
    merged.variantGroup ? JSON.stringify(merged.variantGroup) : null,
    JSON.stringify(merged.sections ?? []),
    merged.inStock ? 1 : 0,
    typeof merged.stockCount === 'number' ? merged.stockCount : 10,
    now,
    id
  );

  if (req.body.image) {
    linkProductPrimaryImage(id, req.body.image);
  }

  return res.json({
    product: getProductById(id),
    categories: getAllCategories(),
  });
});

app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  return res.json({
    deleted: true,
    id,
    categories: getAllCategories(),
  });
});

// Categories CRUD (Step 5.5)
app.get('/api/categories', (_req, res) => {
  res.json({ categories: getAllCategories() });
});

app.post('/api/categories', requireAdmin, (req, res) => {
  const c = req.body;
  if (!c?.id || !c?.name) {
    return res.status(400).json({ error: 'Category id and name are required.' });
  }
  const exists = db.prepare('SELECT id FROM categories WHERE id = ?').get(c.id);
  if (exists) {
    return res.status(409).json({ error: `Category ID "${c.id}" already exists.` });
  }
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO categories (id, name, tagline, image, image_alt, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    c.id,
    c.name,
    c.tagline || 'Curated studio instruments',
    c.image || '/images/workspace-1.jpg',
    c.imageAlt || `${c.name} showcase`,
    now,
    now
  );

  const categories = getAllCategories();
  return res.status(201).json({
    category: categories.find((item) => item.id === c.id),
    categories,
  });
});

app.put('/api/categories/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Category not found.' });
  }

  const name = req.body.name ?? existing.name;
  const tagline = req.body.tagline ?? existing.tagline;
  const image = req.body.image ?? existing.image;
  const imageAlt = req.body.imageAlt ?? existing.image_alt;
  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE categories SET name = ?, tagline = ?, image = ?, image_alt = ?, updated_at = ?
      WHERE id = ?
    `).run(name, tagline, image, imageAlt, now, id);

    db.prepare(`
      UPDATE products SET category_label = ?, updated_at = ? WHERE category = ?
    `).run(name, now, id);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return res.json({
    categories: getAllCategories(),
    products: getAllProducts(),
  });
});

app.delete('/api/categories/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const info = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Category not found.' });
  }
  return res.json({ deleted: true, id, categories: getAllCategories() });
});

// Store & WhatsApp Settings
app.put('/api/settings', requireAdmin, (req, res) => {
  const current = getWhatsappSettings();
  const merged = { ...current, ...req.body };
  if (typeof req.body?.rawNumber === 'string') {
    merged.e164Digits = sanitizeDigits(req.body.rawNumber);
    merged.displayNumber = req.body.rawNumber.trim() || merged.displayNumber;
  }
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO store_settings (key, value_json, updated_at)
    VALUES ('whatsapp', ?, ?)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
  `).run(JSON.stringify(merged), now);

  return res.json({ whatsappSettings: getWhatsappSettings() });
});

// Reset Storefront Database to Seed Defaults
app.post('/api/store/reset', requireAdmin, (_req, res) => {
  seedDatabase({ forceReset: true });
  return res.json({
    products: getAllProducts(),
    categories: getAllCategories(),
    whatsappSettings: getWhatsappSettings(),
    inquiries: getAllInquiries(),
  });
});

// Customer Inquiries & Order Records (Step 5.6)
app.get('/api/inquiries', requireAdmin, (_req, res) => {
  res.json({ inquiries: getAllInquiries() });
});

app.post('/api/inquiries', (req, res) => {
  const body = req.body || {};
  const customerName = String(body.customer?.fullName || '').trim();
  const customerPhone = String(body.customer?.phone || '').trim();
  const customerEmail = String(body.customer?.email || '').trim();
  const phoneDigits = sanitizeDigits(customerPhone);
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (customerName.length < 2 || customerName.length > 120) {
    return res
      .status(400)
      .json({ error: 'Customer name must be between 2 and 120 characters.' });
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 18) {
    return res
      .status(400)
      .json({ error: 'Valid customer phone number (7–18 digits) is required.' });
  }
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return res.status(400).json({ error: 'Customer email address is invalid.' });
  }
  if (rawItems.length === 0) {
    return res
      .status(400)
      .json({ error: 'At least one valid product is required.' });
  }

  const fulfillment = body.fulfillment === 'pickup' ? 'pickup' : 'delivery';
  const streetAddress = String(body.delivery?.streetAddress || '').trim();
  const city = String(body.delivery?.city || '').trim();
  const postalCode = String(body.delivery?.postalCode || '').trim();
  const deliveryNotes = String(body.delivery?.notes || '').trim().slice(0, 300);

  if (
    fulfillment === 'delivery' &&
    (!streetAddress || !city || !postalCode)
  ) {
    return res.status(400).json({
      error: 'Street address, city, and postal code are required for delivery.',
    });
  }

  // Server-side authoritative product, stock, variant & price lookup (never trust frontend prices!)
  const verifiedItems = [];
  for (const rawItem of rawItems) {
    const productId = String(rawItem.productId || '').trim();
    const qty = Number(rawItem.quantity);
    if (!productId || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({
        error: 'Each item must include a valid productId and integer quantity (1–99).',
      });
    }

    const dbProduct = getProductById(productId);
    if (!dbProduct) {
      return res.status(400).json({
        error: `Product "${productId}" was not found in the catalog.`,
      });
    }

    const availableStock = dbProduct.stockCount ?? (dbProduct.inStock ? 15 : 0);
    if (!dbProduct.inStock || availableStock <= 0) {
      return res.status(409).json({
        error: `Product "${dbProduct.name}" is currently out of stock.`,
      });
    }
    if (qty > availableStock) {
      return res.status(409).json({
        error: `Only ${availableStock} units of "${dbProduct.name}" are currently available.`,
      });
    }

    const requestedColor = String(rawItem.selectedColor || '').trim();
    const matchedSwatch = dbProduct.swatches.find(
      (s) => s.name === requestedColor
    );
    const resolvedColor =
      matchedSwatch?.name ?? dbProduct.swatches[0]?.name ?? 'Standard';

    let resolvedVariant;
    let variantDelta = 0;
    if (dbProduct.variantGroup?.options?.length) {
      const requestedVariant = String(rawItem.selectedVariant || '').trim();
      const matchedOpt =
        dbProduct.variantGroup.options.find((o) => o.name === requestedVariant) ??
        dbProduct.variantGroup.options[0];
      resolvedVariant = matchedOpt?.name;
      variantDelta = Number(matchedOpt?.priceDelta || 0);
    }

    const authoritativeUnitPrice = Math.max(1, dbProduct.price + variantDelta);
    verifiedItems.push({
      productId: dbProduct.id,
      sku: dbProduct.sku,
      name: dbProduct.name,
      selectedColor: resolvedColor,
      variantLabel: dbProduct.variantGroup?.label ?? null,
      selectedVariant: resolvedVariant ?? null,
      unitPrice: authoritativeUnitPrice,
      quantity: qty,
      lineTotal: authoritativeUnitPrice * qty,
    });
  }

  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  const inquiryId = `INQ-${datePart}-${randPart}`;
  const isoNow = now.toISOString();

  const settings = getWhatsappSettings();
  const totalQuantity = verifiedItems.reduce((s, i) => s + i.quantity, 0);
  const subtotal = verifiedItems.reduce((s, i) => s + i.lineTotal, 0);
  const shippingFee =
    fulfillment === 'pickup' ||
    subtotal === 0 ||
    subtotal >= settings.freeShippingThreshold
      ? 0
      : settings.standardShippingFee;
  const totalAmount = subtotal + shippingFee;

  const siteOrigin = resolveSiteOrigin(req);
  const cleanLine = (val) =>
    String(val || '')
      .replace(/[\r\n]+/g, ' ')
      .replace(/[*_~`]/g, '')
      .trim();

  const msgLines = [
    `Hello! I want to place an order with ${cleanLine(settings.businessName)}.`,
    '',
    'Order Details:',
    `Order ID: ${inquiryId}`,
    '',
    `Customer Name: ${cleanLine(customerName)}`,
    `Phone: ${cleanLine(customerPhone)}`,
    ...(customerEmail ? [`Email: ${cleanLine(customerEmail)}`] : []),
    '',
  ];
  verifiedItems.forEach((item, idx) => {
    const prefix = verifiedItems.length > 1 ? `Item ${idx + 1} - ` : '';
    msgLines.push(`${prefix}Product: ${cleanLine(item.name)}`);
    msgLines.push(`Product ID: ${item.productId} (SKU: ${item.sku})`);
    msgLines.push(`Colour / Finish: ${cleanLine(item.selectedColor)}`);
    if (item.selectedVariant) {
      msgLines.push(
        `${cleanLine(item.variantLabel || 'Size / Variation')}: ${cleanLine(item.selectedVariant)}`
      );
    }
    msgLines.push(`Quantity: ${item.quantity}`);
    msgLines.push(`Price: $${item.unitPrice.toLocaleString('en-US')}`);
    msgLines.push(`Line Total: $${item.lineTotal.toLocaleString('en-US')}`);
    msgLines.push(
      `Product URL: ${siteOrigin}/?product=${encodeURIComponent(item.productId)}`
    );
    msgLines.push('');
  });
  msgLines.push(`Total Quantity: ${totalQuantity}`);
  msgLines.push(`Subtotal: $${subtotal.toLocaleString('en-US')}`);
  msgLines.push(
    fulfillment === 'pickup'
      ? `Fulfillment: Studio Pickup ($0) — ${cleanLine(settings.pickupLocation)}`
      : `Shipping: ${shippingFee === 0 ? 'Complimentary Express ($0)' : `$${shippingFee}`}`
  );
  msgLines.push(`Total Amount: $${totalAmount.toLocaleString('en-US')}`);
  if (fulfillment === 'delivery') {
    msgLines.push('');
    msgLines.push(
      `Delivery Address: ${[cleanLine(streetAddress), cleanLine(city), cleanLine(postalCode)].join(', ')}`
    );
    if (deliveryNotes) msgLines.push(`Delivery Notes: ${cleanLine(deliveryNotes)}`);
  }
  msgLines.push('');
  msgLines.push(
    'Please confirm my order and share the delivery details. (Awaiting business confirmation)'
  );
  msgLines.push('');
  msgLines.push('Thank you!');
  const authoritativeMessage = msgLines.join('\n');

  const insertInquiry = db.prepare(`
    INSERT INTO customer_inquiries (
      id, customer_name, customer_phone, customer_email, fulfillment_method,
      street_address, city, postal_code, delivery_notes,
      total_quantity, subtotal, shipping_fee, total_amount,
      whatsapp_number, whatsapp_message, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertItem = db.prepare(`
    INSERT INTO order_inquiry_items (
      inquiry_id, product_id, sku, product_name, selected_color,
      variant_label, selected_variant, unit_price, quantity, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    insertInquiry.run(
      inquiryId,
      customerName,
      customerPhone,
      customerEmail,
      fulfillment,
      fulfillment === 'delivery' ? streetAddress : '',
      fulfillment === 'delivery' ? city : '',
      fulfillment === 'delivery' ? postalCode : '',
      fulfillment === 'delivery' ? deliveryNotes : '',
      totalQuantity,
      subtotal,
      shippingFee,
      totalAmount,
      settings.displayNumber,
      authoritativeMessage,
      'pending_whatsapp_confirmation',
      isoNow,
      isoNow
    );

    for (const item of verifiedItems) {
      insertItem.run(
        inquiryId,
        item.productId,
        item.sku,
        item.name,
        item.selectedColor,
        item.variantLabel,
        item.selectedVariant,
        item.unitPrice,
        item.quantity,
        item.lineTotal
      );
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const created = getAllInquiries().find((inq) => inq.id === inquiryId);
  return res.status(201).json({ inquiry: created });
});

app.patch('/api/inquiries/:id/status', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const allowed = new Set([
    'pending_whatsapp_confirmation',
    'confirmed',
    'fulfilled',
    'cancelled',
  ]);
  if (!allowed.has(status)) {
    return res.status(400).json({ error: 'Invalid inquiry status value.' });
  }
  const now = new Date().toISOString();
  const info = db
    .prepare('UPDATE customer_inquiries SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, now, id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Inquiry not found.' });
  }
  const updated = getAllInquiries().find((i) => i.id === id);
  return res.json({ inquiry: updated });
});

app.delete('/api/inquiries/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const info = db.prepare('DELETE FROM customer_inquiries WHERE id = ?').run(id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Inquiry not found.' });
  }
  return res.json({ deleted: true, id });
});

// Dynamic domain-aware robots.txt & sitemap.xml for SEO (Steps 7.6 & 8.7)
function resolveSiteOrigin(req) {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host') || `127.0.0.1:${PORT}`;
  return `${proto}://${host}`;
}

app.get('/robots.txt', (req, res) => {
  const origin = resolveSiteOrigin(req);
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /#/admin\n\nSitemap: ${origin}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const origin = resolveSiteOrigin(req);
  const routes = [
    { path: '/', freq: 'daily', priority: '1.0' },
    { path: '/#/about', freq: 'monthly', priority: '0.8' },
    { path: '/#/contact', freq: 'monthly', priority: '0.8' },
    { path: '/#/faq', freq: 'weekly', priority: '0.8' },
    { path: '/#/shipping-returns', freq: 'monthly', priority: '0.7' },
    { path: '/#/privacy-policy', freq: 'yearly', priority: '0.5' },
    { path: '/#/terms', freq: 'yearly', priority: '0.5' },
  ];
  const urls = routes
    .map(
      (r) =>
        `  <url>\n    <loc>${origin}${r.path}</loc>\n    <changefreq>${r.freq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
    )
    .join('\n');
  res
    .type('application/xml')
    .send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
    );
});

// Return clean JSON 404 for unknown API paths
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Production static bundle serving
const distDir = path.join(ROOT_DIR, 'dist');
const shouldServeDist =
  process.env.SERVE_DIST === 'true' || process.env.NODE_ENV === 'production';
if (shouldServeDist && fs.existsSync(distDir)) {
  app.use(
    express.static(distDir, {
      setHeaders(res, filePath) {
        if (filePath.endsWith(`${path.sep}index.html`)) {
          res.setHeader('Cache-Control', 'no-cache');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.includes(`${path.sep}images${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=604800');
        }
      },
    })
  );
  app.get('/{*splat}', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (process.env.NODE_ENV === 'production') {
  if (AUTH_SECRET === DEFAULT_AUTH_SECRET) {
    console.warn(
      '[kadence security warning] ADMIN_AUTH_SECRET is using the local default. Set a unique secret in production.'
    );
  }
  if (ADMIN_PASSWORD === 'kadence2026') {
    console.warn(
      '[kadence security warning] ADMIN_PASSWORD is using the default studio password. Override it in production.'
    );
  }
}

app.listen(PORT, HOST, () => {
  console.log(`KADENCE SQLite API listening at http://${HOST}:${PORT}`);
});
