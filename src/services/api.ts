import {
  CategoryItem,
  CustomerDetails,
  CustomerInquiryRecord,
  DatabaseStats,
  DeliveryDetails,
  FulfillmentMethod,
  InquiryStatus,
  OrderInquiryItem,
  Product,
  ProductReview,
  WhatsAppSettings,
} from '../types/store';

const TOKEN_STORAGE_KEY = 'kadence_admin_token_v1';

export function getAdminToken(): string | null {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string | null): void {
  try {
    if (token) window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  requireAuth = false
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (requireAuth) {
    const token = getAdminToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface StoreBootstrapResponse {
  products: Product[];
  categories: CategoryItem[];
  whatsappSettings: WhatsAppSettings;
  stats: DatabaseStats;
}

export const api = {
  getHealth: () =>
    requestJson<{ ok: boolean; database: string; dbPath: string; stats: DatabaseStats }>(
      '/api/health'
    ),

  getStoreBootstrap: () => requestJson<StoreBootstrapResponse>('/api/store'),

  loginAdmin: (email: string, password: string) =>
    requestJson<{ authenticated: boolean; email: string; token: string }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    ),

  uploadImage: (dataUrl: string, filename: string, productId?: string) =>
    requestJson<{ id: string; url: string; filename: string; sizeBytes: number }>(
      '/api/uploads',
      {
        method: 'POST',
        body: JSON.stringify({ dataUrl, filename, productId }),
      },
      true
    ),

  createProduct: (product: Product) =>
    requestJson<{ product: Product; categories: CategoryItem[] }>(
      '/api/products',
      {
        method: 'POST',
        body: JSON.stringify(product),
      },
      true
    ),

  updateProduct: (id: string, updates: Partial<Product>) =>
    requestJson<{ product: Product; categories: CategoryItem[] }>(
      `/api/products/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(updates),
      },
      true
    ),

  deleteProduct: (id: string) =>
    requestJson<{ deleted: boolean; id: string; categories: CategoryItem[] }>(
      `/api/products/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  createCategory: (category: Omit<CategoryItem, 'productCount'>) =>
    requestJson<{ category: CategoryItem; categories: CategoryItem[] }>(
      '/api/categories',
      {
        method: 'POST',
        body: JSON.stringify(category),
      },
      true
    ),

  updateCategory: (
    id: string,
    updates: Partial<Omit<CategoryItem, 'productCount'>>
  ) =>
    requestJson<{ categories: CategoryItem[]; products: Product[] }>(
      `/api/categories/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(updates),
      },
      true
    ),

  deleteCategory: (id: string) =>
    requestJson<{ deleted: boolean; id: string; categories: CategoryItem[] }>(
      `/api/categories/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  updateSettings: (updates: Partial<WhatsAppSettings>) =>
    requestJson<{ whatsappSettings: WhatsAppSettings }>(
      '/api/settings',
      {
        method: 'PUT',
        body: JSON.stringify(updates),
      },
      true
    ),

  resetStore: () =>
    requestJson<{
      products: Product[];
      categories: CategoryItem[];
      whatsappSettings: WhatsAppSettings;
      inquiries: CustomerInquiryRecord[];
    }>('/api/store/reset', { method: 'POST' }, true),

  getInquiries: () =>
    requestJson<{ inquiries: CustomerInquiryRecord[] }>(
      '/api/inquiries',
      {},
      true
    ),

  createInquiry: (payload: {
    items: OrderInquiryItem[];
    customer: CustomerDetails;
    fulfillment: FulfillmentMethod;
    delivery: DeliveryDetails;
    whatsappMessage: string;
  }) =>
    requestJson<{ inquiry: CustomerInquiryRecord }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateInquiryStatus: (id: string, status: InquiryStatus) =>
    requestJson<{ inquiry: CustomerInquiryRecord }>(
      `/api/inquiries/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      true
    ),

  deleteInquiry: (id: string) =>
    requestJson<{ deleted: boolean; id: string }>(
      `/api/inquiries/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      true
    ),

  getProductReviews: (productId: string) =>
    requestJson<{ reviews: ProductReview[] }>(
      `/api/products/${encodeURIComponent(productId)}/reviews`
    ),

  createProductReview: (
    productId: string,
    payload: {
      authorName: string;
      authorRole?: string;
      rating: number;
      title: string;
      comment: string;
    }
  ) =>
    requestJson<{
      review: ProductReview;
      reviews: ProductReview[];
      product: Product;
    }>(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
